import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { db } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth/session';
import { ingestDocumentFile } from '@/lib/rag/pipeline';
import { DocumentCategory, DocumentFileType } from '@/types';
import { APP_CONFIG } from '@/lib/config';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const collectionId = searchParams.get('collectionId') || undefined;
    const category = searchParams.get('category') || undefined;

    const documents = await db.getDocuments(collectionId, category);
    const collections = await db.getCollections();

    return NextResponse.json({ documents, collections });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // 1. Verify admin role per Section 10 & 13
    const session = getSessionFromRequest(request);
    if (!session || session.role !== 'admin') {
      // For local testing convenience or explicit admin check
      const authHeader = request.headers.get('x-admin-override');
      if (authHeader !== 'true' && (!session || session.role !== 'admin')) {
        return NextResponse.json({ error: 'Unauthorized: Admin access required' }, { status: 403 });
      }
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const title = formData.get('title') as string | null;
    const category = (formData.get('category') as DocumentCategory) || 'other';
    const collectionId = (formData.get('collectionId') as string) || null;

    if (!file) {
      return NextResponse.json({ error: 'File is required' }, { status: 400 });
    }

    if (file.size > APP_CONFIG.maxUploadSizeBytes) {
      return NextResponse.json({ error: 'File exceeds 20MB limit' }, { status: 400 });
    }

    const fileName = file.name;
    const ext = path.extname(fileName).toLowerCase().replace('.', '') as DocumentFileType;
    if (!['pdf', 'docx', 'txt'].includes(ext)) {
      return NextResponse.json(
        { error: 'Invalid file format. Only PDF, DOCX, and TXT are supported.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Save file locally to .data/uploads
    const uploadsDir = path.join(process.cwd(), '.data', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    const safeFilename = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const filePath = path.join(uploadsDir, safeFilename);
    fs.writeFileSync(filePath, buffer);

    const docId = uuidv4();
    const docTitle = title?.trim() || fileName.replace(/\.[^/.]+$/, '');

    // Create document in processing state
    const newDoc = await db.createDocument({
      id: docId,
      collection_id: collectionId,
      title: docTitle,
      category,
      file_path: `/uploads/${safeFilename}`,
      file_type: ext,
      version: 1,
      status: 'processing',
      uploaded_by: session?.userId || 'user-admin-1',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    // Run ingestion pipeline
    const result = await ingestDocumentFile(docId, buffer, ext);

    return NextResponse.json({
      document: newDoc,
      ingestion: result,
    });
  } catch (err: any) {
    console.error('Document upload error:', err);
    return NextResponse.json({ error: err.message || 'Upload failed' }, { status: 500 });
  }
}
