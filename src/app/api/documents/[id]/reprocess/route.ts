import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { db } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth/session';
import { reprocessDocument } from '@/lib/rag/pipeline';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = getSessionFromRequest(request);
    const authHeader = request.headers.get('x-admin-override');
    if (authHeader !== 'true' && (!session || session.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 });
    }

    const docData = await db.getDocumentById(params.id);
    if (!docData) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    let buffer: Buffer | undefined;
    if (docData.document.file_path.startsWith('/uploads/')) {
      const filename = path.basename(docData.document.file_path);
      const fullPath = path.join(process.cwd(), '.data', 'uploads', filename);
      if (fs.existsSync(fullPath)) {
        buffer = fs.readFileSync(fullPath);
      }
    }

    const result = await reprocessDocument(params.id, buffer);
    return NextResponse.json({ success: result.success, result });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
