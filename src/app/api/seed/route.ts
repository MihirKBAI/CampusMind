import { NextRequest, NextResponse } from 'next/server';
import { localDb } from '@/lib/db/local-store';

export async function POST(request: NextRequest) {
  try {
    // Re-trigger seed check
    const docs = await localDb.getDocuments();
    return NextResponse.json({ success: true, count: docs.length });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
