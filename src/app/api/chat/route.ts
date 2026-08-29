import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth/session';
import { executeRagChatQuery } from '@/lib/rag/pipeline';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, conversationId, department, collectionId } = body;

    if (!message || typeof message !== 'string' || !message.trim()) {
      return NextResponse.json({ error: 'Message content is required' }, { status: 400 });
    }

    // 1. Resolve user session
    const session = getSessionFromRequest(request);
    const userId = session?.userId || 'user-student-1'; // Default student if anonymous

    // 2. Resolve or create conversation
    let activeConvId = conversationId;
    if (!activeConvId) {
      const conv = await db.createConversation(userId, message.trim().slice(0, 35));
      activeConvId = conv.id;
    }

    // 3. Persist user message
    await db.createMessage({
      conversation_id: activeConvId,
      role: 'user',
      content: message.trim(),
      sources: null,
      confidence_score: null,
    });

    // 4. Resolve collection filter if department is selected
    let filterCollectionId = collectionId || null;
    if (!filterCollectionId && department && department !== 'General') {
      const collections = await db.getCollections();
      const match = collections.find((c) =>
        c.name.toLowerCase().includes(department.toLowerCase())
      );
      if (match) {
        filterCollectionId = match.id;
      }
    }

    // 5. Execute RAG pipeline
    const ragResult = await executeRagChatQuery(
      activeConvId,
      message.trim(),
      filterCollectionId
    );

    // 6. Persist assistant message with sources & confidence
    const savedAssistantMsg = await db.createMessage({
      conversation_id: activeConvId,
      role: 'assistant',
      content: ragResult.answer,
      sources: ragResult.sources,
      confidence_score: ragResult.confidence,
    });

    return NextResponse.json({
      messageId: savedAssistantMsg.id,
      answer: ragResult.answer,
      sources: ragResult.sources,
      confidence: ragResult.confidence,
      conversationId: activeConvId,
      unknownState: ragResult.unknownState,
      created_at: savedAssistantMsg.created_at,
    });
  } catch (err: any) {
    console.error('API /api/chat error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to process chat query' },
      { status: 500 }
    );
  }
}
