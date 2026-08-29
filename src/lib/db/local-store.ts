import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  Profile,
  Collection,
  Document,
  DocumentChunk,
  ChunkWithMetadata,
  Conversation,
  Message,
  Feedback,
  SuggestedQuestion,
  AnalyticsData,
} from '@/types';
import {
  SEED_COLLECTIONS,
  SEED_DOCUMENTS,
  SEED_SUGGESTED_QUESTIONS,
} from '@/lib/seed-data';
import { splitTextIntoChunks } from '@/lib/rag/chunker';
import { generateEmbedding } from '@/lib/rag/embedder';
import { rankChunksBySimilarity } from '@/lib/vector';
import bcrypt from 'bcryptjs';

interface DatabaseSchema {
  profiles: (Profile & { password_hash?: string; email?: string })[];
  collections: Collection[];
  documents: Document[];
  document_chunks: DocumentChunk[];
  conversations: Conversation[];
  messages: Message[];
  feedback: Feedback[];
  suggested_questions: SuggestedQuestion[];
}

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadDatabase(): DatabaseSchema {
  ensureDataDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data);
    } catch (e) {
      console.error('Error reading local db file, re-initializing:', e);
    }
  }

  const initialDb: DatabaseSchema = {
    profiles: [],
    collections: [...SEED_COLLECTIONS],
    documents: [],
    document_chunks: [],
    conversations: [],
    messages: [],
    feedback: [],
    suggested_questions: [...SEED_SUGGESTED_QUESTIONS],
  };

  saveDatabase(initialDb);
  return initialDb;
}

function saveDatabase(db: DatabaseSchema): void {
  ensureDataDir();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

export class LocalDatabaseService {
  private db: DatabaseSchema;
  private isSeeded: boolean = false;
  private initPromise: Promise<void>;

  constructor() {
    this.db = loadDatabase();
    this.initPromise = this.ensureDefaultUsersAndSeed();
  }

  private async ensureReady(): Promise<void> {
    await this.initPromise;
  }

  private async ensureDefaultUsersAndSeed() {
    let changed = false;

    // Create default admin and student users if not existing
    const adminExists = this.db.profiles.some((p) => p.email === 'admin@ashgrove.edu');
    if (!adminExists) {
      const adminHash = await bcrypt.hash('admin123', 10);
      this.db.profiles.push({
        id: 'user-admin-1',
        full_name: 'Dr. Evelyn Vance (Dean)',
        email: 'admin@ashgrove.edu',
        password_hash: adminHash,
        role: 'admin',
        department: 'CSE',
        created_at: new Date().toISOString(),
      });
      changed = true;
    }

    const studentExists = this.db.profiles.some((p) => p.email === 'student@ashgrove.edu');
    if (!studentExists) {
      const studentHash = await bcrypt.hash('student123', 10);
      this.db.profiles.push({
        id: 'user-student-1',
        full_name: 'Alex Rivera',
        email: 'student@ashgrove.edu',
        password_hash: studentHash,
        role: 'student',
        department: 'General',
        created_at: new Date().toISOString(),
      });
      changed = true;
    }

    if (this.db.collections.length === 0) {
      this.db.collections = [...SEED_COLLECTIONS];
      changed = true;
    }

    if (this.db.suggested_questions.length === 0) {
      this.db.suggested_questions = [...SEED_SUGGESTED_QUESTIONS];
      changed = true;
    }

    // If no documents exist, seed sample docs
    if (this.db.documents.length === 0 && !this.isSeeded) {
      this.isSeeded = true;
      console.log('Seeding initial documents into local vector store...');
      for (const seedDoc of SEED_DOCUMENTS) {
        const docId = uuidv4();
        const newDoc: Document = {
          id: docId,
          collection_id: seedDoc.collectionId,
          title: seedDoc.title,
          category: seedDoc.category,
          file_path: `/uploads/${seedDoc.title.toLowerCase().replace(/\s+/g, '_')}.${seedDoc.fileType}`,
          file_type: seedDoc.fileType,
          version: 1,
          status: 'ready',
          uploaded_by: 'user-admin-1',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        this.db.documents.push(newDoc);

        const chunks = splitTextIntoChunks(seedDoc.pages);
        for (const c of chunks) {
          const emb = await generateEmbedding(c.content);
          this.db.document_chunks.push({
            id: uuidv4(),
            document_id: docId,
            content: c.content,
            embedding: emb,
            chunk_index: c.chunkIndex,
            page_number: c.pageNumber,
            token_count: c.tokenCount,
            created_at: new Date().toISOString(),
          });
        }
      }
      changed = true;
      console.log(`Seeded ${this.db.documents.length} documents and ${this.db.document_chunks.length} chunks.`);
    }

    if (changed) {
      saveDatabase(this.db);
    }
  }

  // --- Profile Operations ---
  async getProfileByEmail(email: string) {
    await this.ensureReady();
    this.db = loadDatabase();
    return this.db.profiles.find((p) => p.email?.toLowerCase() === email.toLowerCase()) || null;
  }

  async getProfileById(id: string): Promise<Profile | null> {
    await this.ensureReady();
    this.db = loadDatabase();
    const p = this.db.profiles.find((p) => p.id === id);
    if (!p) return null;
    return {
      id: p.id,
      full_name: p.full_name,
      role: p.role,
      department: p.department,
      created_at: p.created_at,
    };
  }

  async createProfile(profile: Profile & { email?: string; password_hash?: string }) {
    await this.ensureReady();
    this.db = loadDatabase();
    this.db.profiles.push(profile);
    saveDatabase(this.db);
    return profile;
  }

  // --- Collections ---
  async getCollections(): Promise<Collection[]> {
    await this.ensureReady();
    this.db = loadDatabase();
    return this.db.collections;
  }

  // --- Documents ---
  async getDocuments(collectionId?: string, category?: string): Promise<Document[]> {
    await this.ensureReady();
    this.db = loadDatabase();
    let docs = [...this.db.documents];
    if (collectionId) {
      docs = docs.filter((d) => d.collection_id === collectionId);
    }
    if (category) {
      docs = docs.filter((d) => d.category === category);
    }
    // Enrich with chunk count
    return docs.map((doc) => {
      const chunkCount = this.db.document_chunks.filter((c) => c.document_id === doc.id).length;
      return { ...doc, chunk_count: chunkCount };
    });
  }

  async getDocumentById(id: string): Promise<{ document: Document; chunks: DocumentChunk[] } | null> {
    await this.ensureReady();
    this.db = loadDatabase();
    const document = this.db.documents.find((d) => d.id === id);
    if (!document) return null;
    const chunks = this.db.document_chunks.filter((c) => c.document_id === id);
    return { document, chunks };
  }

  async createDocument(doc: Document): Promise<Document> {
    await this.ensureReady();
    this.db = loadDatabase();
    this.db.documents.push(doc);
    saveDatabase(this.db);
    return doc;
  }

  async updateDocumentStatus(id: string, status: 'processing' | 'ready' | 'failed', version?: number) {
    await this.ensureReady();
    this.db = loadDatabase();
    const doc = this.db.documents.find((d) => d.id === id);
    if (doc) {
      doc.status = status;
      if (version) doc.version = version;
      doc.updated_at = new Date().toISOString();
      saveDatabase(this.db);
    }
  }

  async deleteDocument(id: string): Promise<boolean> {
    await this.ensureReady();
    this.db = loadDatabase();
    const initialCount = this.db.documents.length;
    this.db.documents = this.db.documents.filter((d) => d.id !== id);
    // Cascade delete chunks per Specs2.md Section 6.5
    this.db.document_chunks = this.db.document_chunks.filter((c) => c.document_id !== id);
    saveDatabase(this.db);
    return this.db.documents.length < initialCount;
  }

  // --- Document Chunks & Vector Search ---
  async deleteChunksForDocument(documentId: string): Promise<void> {
    await this.ensureReady();
    this.db = loadDatabase();
    this.db.document_chunks = this.db.document_chunks.filter((c) => c.document_id !== documentId);
    saveDatabase(this.db);
  }

  async insertChunks(chunks: DocumentChunk[]): Promise<void> {
    await this.ensureReady();
    this.db = loadDatabase();
    this.db.document_chunks.push(...chunks);
    saveDatabase(this.db);
  }

  /**
   * Vector search equivalent to match_document_chunks RPC
   */
  async matchDocumentChunks(
    queryEmbedding: number[],
    matchCount: number = 5,
    filterCollectionId?: string | null
  ): Promise<ChunkWithMetadata[]> {
    await this.ensureReady();
    this.db = loadDatabase();
    // Only search ready documents
    const readyDocMap = new Map(
      this.db.documents.filter((d) => d.status === 'ready').map((d) => [d.id, d])
    );

    const candidates: ChunkWithMetadata[] = [];
    for (const chunk of this.db.document_chunks) {
      const doc = readyDocMap.get(chunk.document_id);
      if (doc) {
        if (!filterCollectionId || doc.collection_id === filterCollectionId) {
          candidates.push({
            ...chunk,
            title: doc.title,
            category: doc.category,
          });
        }
      }
    }

    return rankChunksBySimilarity(queryEmbedding, candidates, matchCount);
  }

  // --- Conversations & Messages ---
  async getConversations(userId: string): Promise<Conversation[]> {
    await this.ensureReady();
    this.db = loadDatabase();
    return this.db.conversations
      .filter((c) => c.user_id === userId)
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
  }

  async getConversationById(id: string, userId?: string): Promise<{ conversation: Conversation; messages: Message[] } | null> {
    await this.ensureReady();
    this.db = loadDatabase();
    const conversation = this.db.conversations.find((c) => c.id === id && (!userId || c.user_id === userId));
    if (!conversation) return null;
    const messages = this.db.messages
      .filter((m) => m.conversation_id === id)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    return { conversation, messages };
  }

  async createConversation(userId: string, title: string = 'New Conversation'): Promise<Conversation> {
    await this.ensureReady();
    this.db = loadDatabase();
    const conv: Conversation = {
      id: uuidv4(),
      user_id: userId,
      title,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    this.db.conversations.unshift(conv);
    saveDatabase(this.db);
    return conv;
  }

  async updateConversationTitle(id: string, title: string): Promise<void> {
    await this.ensureReady();
    this.db = loadDatabase();
    const conv = this.db.conversations.find((c) => c.id === id);
    if (conv) {
      conv.title = title;
      conv.updated_at = new Date().toISOString();
      saveDatabase(this.db);
    }
  }

  async deleteConversation(id: string, userId?: string): Promise<boolean> {
    await this.ensureReady();
    this.db = loadDatabase();
    const initialLen = this.db.conversations.length;
    this.db.conversations = this.db.conversations.filter(
      (c) => !(c.id === id && (!userId || c.user_id === userId))
    );
    this.db.messages = this.db.messages.filter((m) => m.conversation_id !== id);
    saveDatabase(this.db);
    return this.db.conversations.length < initialLen;
  }

  async createMessage(msg: Omit<Message, 'id' | 'created_at'>): Promise<Message> {
    await this.ensureReady();
    this.db = loadDatabase();
    const message: Message = {
      id: uuidv4(),
      conversation_id: msg.conversation_id,
      role: msg.role,
      content: msg.content,
      sources: msg.sources || null,
      confidence_score: msg.confidence_score !== undefined ? msg.confidence_score : null,
      created_at: new Date().toISOString(),
    };
    this.db.messages.push(message);

    // Update conversation timestamp
    const conv = this.db.conversations.find((c) => c.id === msg.conversation_id);
    if (conv) {
      conv.updated_at = message.created_at;
      if (conv.title === 'New Conversation' && msg.role === 'user') {
        conv.title = msg.content.slice(0, 40) + (msg.content.length > 40 ? '...' : '');
      }
    }

    saveDatabase(this.db);
    return message;
  }

  // --- Feedback ---
  async createFeedback(fb: Omit<Feedback, 'id' | 'created_at'>): Promise<Feedback> {
    await this.ensureReady();
    this.db = loadDatabase();
    const feedback: Feedback = {
      id: uuidv4(),
      message_id: fb.message_id,
      user_id: fb.user_id,
      rating: fb.rating,
      comment: fb.comment || null,
      created_at: new Date().toISOString(),
    };
    this.db.feedback.push(feedback);
    saveDatabase(this.db);
    return feedback;
  }

  // --- Suggested Questions ---
  async getSuggestedQuestions(department?: string | null): Promise<SuggestedQuestion[]> {
    await this.ensureReady();
    this.db = loadDatabase();
    if (!department || department === 'General') {
      return this.db.suggested_questions.filter((sq) => sq.is_active);
    }
    const collection = this.db.collections.find((c) =>
      c.name.toLowerCase().includes(department.toLowerCase())
    );
    if (!collection) {
      return this.db.suggested_questions.filter((sq) => sq.is_active);
    }
    const deptQuestions = this.db.suggested_questions.filter(
      (sq) => sq.collection_id === collection.id && sq.is_active
    );
    const generalQuestions = this.db.suggested_questions.filter(
      (sq) => sq.collection_id === 'col-general' && sq.is_active
    );
    return [...deptQuestions, ...generalQuestions];
  }

  // --- Admin Analytics ---
  async getAnalytics(): Promise<AnalyticsData> {
    await this.ensureReady();
    this.db = loadDatabase();
    const assistantMessages = this.db.messages.filter((m) => m.role === 'assistant');
    const totalQueries = assistantMessages.length;
    
    let sumConfidence = 0;
    let validConfCount = 0;
    for (const m of assistantMessages) {
      if (typeof m.confidence_score === 'number') {
        sumConfidence += m.confidence_score;
        validConfCount++;
      }
    }
    const averageConfidence = validConfCount > 0 ? Number((sumConfidence / validConfCount).toFixed(2)) : 0;

    const positiveFeedbackCount = this.db.feedback.filter((f) => f.rating === 'up').length;
    const negativeFeedbackCount = this.db.feedback.filter((f) => f.rating === 'down').length;

    // Category breakdown
    const catMap = new Map<string, number>();
    for (const doc of this.db.documents) {
      catMap.set(doc.category, (catMap.get(doc.category) || 0) + 1);
    }
    const categoryBreakdown = Array.from(catMap.entries()).map(([category, count]) => ({ category, count }));

    // Recent queries
    const userMessages = this.db.messages.filter((m) => m.role === 'user').slice(-10).reverse();
    const recentQueries = userMessages.map((um) => {
      const reply = this.db.messages.find(
        (m) => m.conversation_id === um.conversation_id && m.role === 'assistant' && new Date(m.created_at) > new Date(um.created_at)
      );
      return {
        question: um.content,
        confidence: reply?.confidence_score || 0,
        created_at: um.created_at,
        sourcesCount: reply?.sources?.length || 0,
      };
    });

    const unansweredQueries = recentQueries
      .filter((q) => q.confidence < 0.75)
      .map((q) => ({
        question: q.question,
        confidence: q.confidence,
        created_at: q.created_at,
      }));

    return {
      totalQueries,
      averageConfidence,
      positiveFeedbackCount,
      negativeFeedbackCount,
      totalDocuments: this.db.documents.length,
      totalChunks: this.db.document_chunks.length,
      categoryBreakdown,
      recentQueries,
      unansweredQueries,
    };
  }
}

export const localDb = new LocalDatabaseService();
