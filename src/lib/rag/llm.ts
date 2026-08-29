import { APP_CONFIG } from '@/lib/config';
import { ChunkWithMetadata } from '@/types';
import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';

export const REFUSAL_MESSAGE =
  "I couldn't find that in the college's uploaded documents. You may want to check with the relevant department office directly.";

/**
 * Construct the grounded context string with clean source labels
 */
export function formatRetrievedContext(chunks: ChunkWithMetadata[]): string {
  if (!chunks || chunks.length === 0) return 'No context retrieved.';

  return chunks
    .map((chunk, index) => {
      const title = chunk.title || 'Official Document';
      const pageInfo = chunk.page_number ? ` (Page ${chunk.page_number})` : '';
      return `[Source ${index + 1}: ${title}${pageInfo}]\n${chunk.content}\n`;
    })
    .join('\n---\n\n');
}

/**
 * Generate grounded answer from retrieved chunks using OpenAI or Gemini
 */
export async function generateGroundedAnswer(
  userQuestion: string,
  retrievedChunks: ChunkWithMetadata[]
): Promise<string> {
  // If no chunks provided, return exact refusal message per rule 3
  if (!retrievedChunks || retrievedChunks.length === 0) {
    return REFUSAL_MESSAGE;
  }

  const contextText = formatRetrievedContext(retrievedChunks);

  const systemPrompt = `You are CampusMind, an information assistant for ${APP_CONFIG.institutionName}. Answer the student's question using ONLY the context provided below. Do not use outside knowledge, even if you know the general answer.

Rules:
1. If the context fully answers the question, answer clearly and cite which source(s) you used.
2. If the context only partially answers it, answer what you can and state plainly what isn't covered.
3. If the context does not contain relevant information, respond exactly:
   "${REFUSAL_MESSAGE}"
   Do not guess, and do not answer from general knowledge.
4. Never fabricate a document name, page number, deadline, fee amount, or policy detail that isn't present in the context.
5. Keep answers concise and student-friendly; use short paragraphs or bullet points for multi-part answers (e.g., a list of documents required for admission).`;

  const userPrompt = `Context:
${contextText}

Student question: ${userQuestion}`;

  // 1. Try OpenAI if API key available
  if (APP_CONFIG.ai.openaiApiKey) {
    try {
      const openai = new OpenAI({ apiKey: APP_CONFIG.ai.openaiApiKey });
      const response = await openai.chat.completions.create({
        model: APP_CONFIG.ai.llmModel || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.1, // low temperature for deterministic RAG grounding
      });

      const reply = response.choices[0]?.message?.content?.trim();
      if (reply) return reply;
    } catch (err: any) {
      console.warn('OpenAI completion failed, trying fallback:', err?.message);
    }
  }

  // 2. Try Gemini if API key available
  if (APP_CONFIG.ai.geminiApiKey) {
    try {
      const genAI = new GoogleGenerativeAI(APP_CONFIG.ai.geminiApiKey);
      const model = genAI.getGenerativeModel({
        model: 'gemini-1.5-flash',
        systemInstruction: systemPrompt,
        generationConfig: {
          temperature: 0.1,
        },
      });

      const result = await model.generateContent(userPrompt);
      const text = result.response.text()?.trim();
      if (text) return text;
    } catch (err: any) {
      console.warn('Gemini completion failed, trying fallback:', err?.message);
    }
  }

  // 3. High quality local synthesis fallback for offline/local run
  return synthesizeAnswerLocally(userQuestion, retrievedChunks);
}

/**
 * Intelligent local RAG synthesizer when no cloud LLM API keys are provided
 */
function synthesizeAnswerLocally(
  question: string,
  chunks: ChunkWithMetadata[]
): string {
  if (!chunks || chunks.length === 0) {
    return REFUSAL_MESSAGE;
  }

  // Extract most relevant sentences matching question keywords
  const qWords = question.toLowerCase().replace(/[^a-z0-9]/g, ' ').split(/\s+/).filter(w => w.length > 2);
  const matchedPoints: string[] = [];

  for (const chunk of chunks) {
    const lines = chunk.content.split(/\n+/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.length > 20) {
        const lineLower = trimmed.toLowerCase();
        const matchCount = qWords.filter(w => lineLower.includes(w)).length;
        if (matchCount > 0 && !matchedPoints.includes(trimmed)) {
          matchedPoints.push(trimmed);
        }
      }
    }
  }

  if (matchedPoints.length === 0) {
    // Return top chunk content directly with source header
    const topChunk = chunks[0];
    return `Based on the **${topChunk.title || 'college document'}**${topChunk.page_number ? ` (Page ${topChunk.page_number})` : ''}:\n\n${topChunk.content.slice(0, 450)}...`;
  }

  const topSources = Array.from(new Set(chunks.map(c => c.title || 'Official College Record'))).join(', ');
  
  let answer = `According to **${topSources}**:\n\n`;
  const bullets = matchedPoints.slice(0, 5).map(p => `• ${p}`).join('\n\n');
  answer += bullets;

  return answer;
}
