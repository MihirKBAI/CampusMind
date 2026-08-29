import { v4 as uuidv4 } from 'uuid';
import { db } from '@/lib/db';
import { APP_CONFIG } from '@/lib/config';
import { extractTextFromBuffer } from './extractor';
import { splitTextIntoChunks } from './chunker';
import { generateEmbedding, generateBatchEmbeddings } from './embedder';
import { generateGroundedAnswer, REFUSAL_MESSAGE } from './llm';
import {
  Document,
  DocumentChunk,
  MessageSource,
  ChatResponse,
  UnknownState,
} from '@/types';

/**
 * End-to-end ingestion pipeline:
 * Takes an uploaded file buffer, extracts text per page, chunks it, generates embeddings,
 * and saves chunks to the database. Updates document status from 'processing' to 'ready' or 'failed'.
 */
export async function ingestDocumentFile(
  documentId: string,
  fileBuffer: Buffer,
  fileType: 'pdf' | 'docx' | 'txt'
): Promise<{ success: boolean; chunkCount: number; error?: string }> {
  try {
    // 1. Extract text per page
    const rawPages = await extractTextFromBuffer(fileBuffer, fileType);
    if (!rawPages || rawPages.length === 0 || rawPages.every((p) => !p.text.trim())) {
      throw new Error('No readable text content extracted from document.');
    }

    // 2. Split with recursive character chunker (~600 tokens, 15% overlap)
    const chunkPayloads = splitTextIntoChunks(rawPages);
    if (chunkPayloads.length === 0) {
      throw new Error('Could not generate chunks from extracted text.');
    }

    // 3. Batch generate embeddings
    const texts = chunkPayloads.map((c) => c.content);
    const embeddings = await generateBatchEmbeddings(texts);

    // 4. Create document chunk entities
    const chunks: DocumentChunk[] = chunkPayloads.map((payload, idx) => ({
      id: uuidv4(),
      document_id: documentId,
      content: payload.content,
      embedding: embeddings[idx],
      chunk_index: payload.chunkIndex,
      page_number: payload.pageNumber,
      token_count: payload.tokenCount,
      created_at: new Date().toISOString(),
    }));

    // 5. Delete any existing chunks (for clean idempotency / updates)
    await db.deleteChunksForDocument(documentId);

    // 6. Insert new chunks
    await db.insertChunks(chunks);

    // 7. Update document status to ready
    await db.updateDocumentStatus(documentId, 'ready');

    return { success: true, chunkCount: chunks.length };
  } catch (err: any) {
    console.error(`Document ingestion failed for ${documentId}:`, err);
    await db.updateDocumentStatus(documentId, 'failed');
    return { success: false, chunkCount: 0, error: err.message || 'Ingestion failed' };
  }
}

/**
 * Reprocess an existing document
 */
export async function reprocessDocument(
  documentId: string,
  fileBuffer?: Buffer
): Promise<{ success: boolean; chunkCount: number; error?: string }> {
  try {
    const docData = await db.getDocumentById(documentId);
    if (!docData) {
      return { success: false, chunkCount: 0, error: 'Document not found' };
    }

    await db.updateDocumentStatus(documentId, 'processing', docData.document.version + 1);

    // If buffer is provided, re-ingest directly
    if (fileBuffer) {
      return ingestDocumentFile(documentId, fileBuffer, docData.document.file_type);
    }

    // If no buffer, re-embed existing chunk texts
    if (docData.chunks.length > 0) {
      const texts = docData.chunks.map((c) => c.content);
      const embeddings = await generateBatchEmbeddings(texts);
      const updatedChunks: DocumentChunk[] = docData.chunks.map((c, i) => ({
        ...c,
        embedding: embeddings[i],
      }));
      await db.deleteChunksForDocument(documentId);
      await db.insertChunks(updatedChunks);
      await db.updateDocumentStatus(documentId, 'ready', docData.document.version + 1);
      return { success: true, chunkCount: updatedChunks.length };
    }

    await db.updateDocumentStatus(documentId, 'ready', docData.document.version + 1);
    return { success: true, chunkCount: 0 };
  } catch (err: any) {
    await db.updateDocumentStatus(documentId, 'failed');
    return { success: false, chunkCount: 0, error: err.message };
  }
}

/**
 * Check if question is ambiguous (Section 5, State 3)
 */
function checkAmbiguity(question: string): { isAmbiguous: boolean; prompt?: string } {
  const q = question.toLowerCase().trim();
  
  // Generic single-word / broad inquiries
  if (['fees', 'fee', 'what is the fee', 'how much fee', 'fee structure'].includes(q)) {
    return {
      isAmbiguous: true,
      prompt: "Which fee structure are you looking for? (e.g., CSE Tuition, ECE Tuition, Mechanical, Civil, or Hostel & Mess Fees?)",
    };
  }

  if (['curriculum', 'syllabus', 'courses', 'subjects'].includes(q)) {
    return {
      isAmbiguous: true,
      prompt: "Which department's syllabus would you like to view? (CSE, ECE, Mechanical, or Civil?)",
    };
  }

  return { isAmbiguous: false };
}

/**
 * End-to-end Chat RAG Query pipeline:
 * 1. Embed query
 * 2. Vector search top-k chunks
 * 3. Threshold cutoff (< 0.75 -> refusal)
 * 4. Grounded LLM response
 * 5. Attach sources & confidence score
 */
export async function executeRagChatQuery(
  conversationId: string,
  userQuestion: string,
  filterCollectionId?: string | null
): Promise<ChatResponse> {
  const trimmedQuestion = userQuestion.trim();

  // 1. Check for Ambiguity (Section 5, State 3)
  const ambiguity = checkAmbiguity(trimmedQuestion);
  if (ambiguity.isAmbiguous && ambiguity.prompt) {
    return {
      answer: ambiguity.prompt,
      sources: [],
      confidence: 0.9,
      conversationId,
      unknownState: 'ambiguous',
    };
  }

  // 2. Generate embedding for query
  const queryEmbedding = await generateEmbedding(trimmedQuestion);

  // 3. Match candidate chunks via vector similarity
  const candidateChunks = await db.matchDocumentChunks(
    queryEmbedding,
    APP_CONFIG.topKRetrievalCount,
    filterCollectionId
  );

  // Top similarity score
  const topSimilarity = candidateChunks.length > 0 ? (candidateChunks[0].similarity || 0) : 0;

  // 4. Threshold cutoff check (Section 0 & Section 5 State 1)
  // Non-negotiable constraint: below 0.75 similarity => treat as "no relevant documents"
  if (candidateChunks.length === 0 || topSimilarity < APP_CONFIG.similarityThreshold) {
    return {
      answer: REFUSAL_MESSAGE,
      sources: [],
      confidence: topSimilarity,
      conversationId,
      unknownState: 'no_relevant_docs',
    };
  }

  // 5. Filter chunks above threshold
  const qualifyingChunks = candidateChunks.filter(
    (c) => (c.similarity || 0) >= APP_CONFIG.similarityThreshold
  );

  // 6. Generate grounded LLM completion
  const answer = await generateGroundedAnswer(trimmedQuestion, qualifyingChunks);

  // 7. Assemble structured sources from the retrieval layer
  const sources: MessageSource[] = qualifyingChunks.map((chunk) => ({
    documentId: chunk.document_id,
    title: chunk.title || 'Official Document',
    page: chunk.page_number,
    similarity: chunk.similarity || topSimilarity,
    chunkText: chunk.content,
    category: chunk.category,
  }));

  // Determine state
  const isRefusal = answer.includes("I couldn't find that in the college's uploaded documents");
  const unknownState: UnknownState = isRefusal
    ? 'no_relevant_docs'
    : topSimilarity < APP_CONFIG.confidenceHighThreshold
    ? 'partially_covered'
    : 'none';

  return {
    answer,
    sources,
    confidence: topSimilarity,
    conversationId,
    unknownState,
  };
}
