import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, clearSessionCookie } from '@/lib/auth/session';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const profile = await db.getProfileById(session.userId);
  return NextResponse.json({ user: profile || session }, { status: 200 });
}

export async function POST(request: NextRequest) {
  // Logout
  const response = NextResponse.json({ success: true });
  clearSessionCookie(response.headers);
  return response;
}
