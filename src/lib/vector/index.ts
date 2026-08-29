import { ChunkWithMetadata } from '@/types';

/**
 * Compute the cosine similarity between two numeric vectors.
 * Returns a value between -1.0 and 1.0 (typically 0.0 to 1.0 for normalized embeddings).
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (!vecA || !vecB || vecA.length === 0 || vecB.length === 0) return 0;
  if (vecA.length !== vecB.length) {
    // If dimension mismatch, compute on overlapping slice or return 0
    const minLen = Math.min(vecA.length, vecB.length);
    vecA = vecA.slice(0, minLen);
    vecB = vecB.slice(0, minLen);
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  const similarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  return Math.max(-1, Math.min(1, similarity));
}

/**
 * Rank candidate chunks against a query embedding using exact cosine similarity.
 */
export function rankChunksBySimilarity(
  queryEmbedding: number[],
  chunks: ChunkWithMetadata[],
  topK: number = 5,
  collectionId?: string | null
): ChunkWithMetadata[] {
  let filtered = chunks;
  if (collectionId) {
    // If filtering by collection
    filtered = chunks.filter((c) => (c as any).collection_id === collectionId);
  }

  const scored = filtered.map((chunk) => {
    const similarity = cosineSimilarity(queryEmbedding, chunk.embedding);
    return {
      ...chunk,
      similarity: Number(similarity.toFixed(4)),
    };
  });

  // Sort descending by similarity score
  scored.sort((a, b) => (b.similarity || 0) - (a.similarity || 0));

  return scored.slice(0, topK);
}

/**
 * Normalize an embedding vector to unit length
 */
export function normalizeVector(vec: number[]): number[] {
  const norm = Math.sqrt(vec.reduce((sum, val) => sum + val * val, 0));
  if (norm === 0) return vec;
  return vec.map((v) => v / norm);
}
