import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth/session';

export async function POST(request: NextRequest) {
  try {
    const session = getSessionFromRequest(request);
    const userId = session?.userId || 'user-student-1';
    const body = await request.json();
    const { messageId, rating, comment } = body;

    if (!messageId || !rating || !['up', 'down'].includes(rating)) {
      return NextResponse.json({ error: 'Valid messageId and rating (up/down) required' }, { status: 400 });
    }

    const feedback = await db.createFeedback({
      message_id: messageId,
      user_id: userId,
      rating,
      comment: comment || null,
    });

    return NextResponse.json({ success: true, feedback });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
