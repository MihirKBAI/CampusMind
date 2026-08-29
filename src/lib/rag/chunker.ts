import { APP_CONFIG } from '@/lib/config';

export interface RawPageText {
  pageNumber: number;
  text: string;
}

export interface ChunkPayload {
  content: string;
  chunkIndex: number;
  pageNumber: number | null;
  tokenCount: number;
}

/**
 * Estimate token count for a piece of text (1 token ≈ 4 English characters or ~0.75 words)
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.ceil(text.trim().length / 4);
}

/**
 * Recursive character text splitter following Section 4.1 of Specs2.md
 * Targets ~600 tokens (~2400 chars) per chunk with ~15% overlap (~90 tokens / ~360 chars).
 * Splits on:
 * 1. Double newlines (paragraphs)
 * 2. Single newlines (lines/bullet points)
 * 3. Sentence terminators (. ! ?)
 * 4. Word boundary (spaces)
 * 5. Character fallback
 */
export function splitTextIntoChunks(
  rawPages: RawPageText[],
  targetTokens: number = APP_CONFIG.chunkSizeTokens,
  overlapTokens: number = APP_CONFIG.chunkOverlapTokens
): ChunkPayload[] {
  const targetChars = targetTokens * 4;
  const overlapChars = overlapTokens * 4;
  const chunks: ChunkPayload[] = [];
  let chunkIndex = 0;

  for (const page of rawPages) {
    const pageText = page.text.trim();
    if (!pageText) continue;

    // If page fits comfortably in one chunk
    if (pageText.length <= targetChars + 100) {
      chunks.push({
        content: pageText,
        chunkIndex: chunkIndex++,
        pageNumber: page.pageNumber,
        tokenCount: estimateTokens(pageText),
      });
      continue;
    }

    // Split page text recursively
    const pageChunks = recursiveSplit(pageText, targetChars, overlapChars);
    for (const chunkContent of pageChunks) {
      const trimmed = chunkContent.trim();
      if (trimmed.length > 20) { // filter out near-empty noise
        chunks.push({
          content: trimmed,
          chunkIndex: chunkIndex++,
          pageNumber: page.pageNumber,
          tokenCount: estimateTokens(trimmed),
        });
      }
    }
  }

  return chunks;
}

function recursiveSplit(text: string, maxChars: number, overlapChars: number): string[] {
  const separators = ['\n\n', '\n', '. ', '? ', '! ', '; ', ', ', ' '];
  
  function split(str: string, sepIndex: number): string[] {
    if (str.length <= maxChars) {
      return [str];
    }
    
    if (sepIndex >= separators.length) {
      // Hard split fallback as last resort
      const pieces: string[] = [];
      let start = 0;
      while (start < str.length) {
        const end = Math.min(start + maxChars, str.length);
        pieces.push(str.slice(start, end));
        start = end - overlapChars;
        if (start < 0 || start >= str.length) break;
      }
      return pieces;
    }

    const sep = separators[sepIndex];
    const parts = str.split(sep);
    const result: string[] = [];
    let current = '';

    for (let i = 0; i < parts.length; i++) {
      const piece = parts[i];
      const test = current ? `${current}${sep}${piece}` : piece;

      if (test.length <= maxChars) {
        current = test;
      } else {
        if (current) {
          result.push(current);
          
          // Calculate overlap context from previous chunk
          const words = current.split(' ');
          let overlapContext = '';
          for (let w = words.length - 1; w >= 0; w--) {
            const candidate = words.slice(w).join(' ');
            if (candidate.length <= overlapChars) {
              overlapContext = candidate;
            } else {
              break;
            }
          }
          current = overlapContext ? `${overlapContext}${sep}${piece}` : piece;
        } else {
          // A single element is larger than maxChars, recurse with finer separator
          const subPieces = split(piece, sepIndex + 1);
          result.push(...subPieces);
          current = '';
        }
      }
    }

    if (current) {
      result.push(current);
    }

    return result;
  }

  return split(text, 0);
}
