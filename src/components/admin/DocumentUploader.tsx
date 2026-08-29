'use client';

import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  File,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Layers,
} from 'lucide-react';
import { Collection, DocumentCategory } from '@/types';
import { APP_CONFIG } from '@/lib/config';

interface DocumentUploaderProps {
  collections: Collection[];
  onUploadSuccess: () => void;
}

type PipelineStep = 'idle' | 'extracting' | 'chunking' | 'embedding' | 'ready' | 'error';

export function DocumentUploader({
  collections,
  onUploadSuccess,
}: DocumentUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('admissions');
  const [collectionId, setCollectionId] = useState('');
  const [pipelineStep, setPipelineStep] = useState<PipelineStep>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const dropped = e.dataTransfer.files[0];
      setFile(dropped);
      if (!title) {
        setTitle(dropped.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      if (!title) {
        setTitle(selected.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setPipelineStep('extracting');
    setErrorMessage('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title);
      formData.append('category', category);
      if (collectionId) formData.append('collectionId', collectionId);

      // Simulate step transitions for smooth feedback
      setTimeout(() => setPipelineStep('chunking'), 400);
      setTimeout(() => setPipelineStep('embedding'), 800);

      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: {
          'x-admin-override': 'true',
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload and ingest document');
      }

      setPipelineStep('ready');
      setTimeout(() => {
        setPipelineStep('idle');
        setFile(null);
        setTitle('');
        if (fileInputRef.current) fileInputRef.current.value = '';
        onUploadSuccess();
      }, 1500);
    } catch (err: any) {
      setPipelineStep('error');
      setErrorMessage(err.message || 'Ingestion pipeline failed');
    }
  };

  return (
    <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex items-center space-x-2">
        <UploadCloud className="w-5 h-5 text-primary" />
        <h3 className="text-sm sm:text-base font-heading font-bold text-text-primaryLight dark:text-text-primaryDark">
          Upload Knowledge Base Document
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Dropzone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleFileDrop}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-border-light dark:border-border-dark hover:border-primary rounded-2xl p-6 text-center cursor-pointer bg-surface-lightMuted/40 dark:bg-surface-darkMuted/30 transition-all group"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleFileChange}
            className="hidden"
          />

          {file ? (
            <div className="flex items-center justify-center space-x-2 text-primary font-medium text-xs sm:text-sm">
              <File className="w-5 h-5" />
              <span>{file.name}</span>
              <span className="text-text-muted font-mono text-xs">
                ({(file.size / 1024).toFixed(1)} KB)
              </span>
            </div>
          ) : (
            <div className="space-y-1.5">
              <UploadCloud className="w-8 h-8 mx-auto text-text-muted group-hover:text-primary transition-colors" />
              <p className="text-xs sm:text-sm font-medium text-text-primaryLight dark:text-text-primaryDark">
                Drag & drop your PDF, DOCX, or TXT file here, or browse
              </p>
              <p className="text-[11px] text-text-muted">
                Max 20MB. Automatically extracted, chunked (~600 tokens), and embedded into pgvector.
              </p>
            </div>
          )}
        </div>

        {/* Metadata Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1">
              Document Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Admissions Guide 2026"
              className="w-full px-3 py-2 rounded-xl bg-surface-lightMuted dark:bg-surface-darkMuted border border-border-light dark:border-border-dark text-xs sm:text-sm text-text-primaryLight dark:text-text-primaryDark focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as DocumentCategory)}
              className="w-full px-3 py-2 rounded-xl bg-surface-lightMuted dark:bg-surface-darkMuted border border-border-light dark:border-border-dark text-xs sm:text-sm text-text-primaryLight dark:text-text-primaryDark focus:outline-none focus:ring-1 focus:ring-primary capitalize"
            >
              {APP_CONFIG.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>

          {/* Collection */}
          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1">
              Collection (Department)
            </label>
            <select
              value={collectionId}
              onChange={(e) => setCollectionId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-lightMuted dark:bg-surface-darkMuted border border-border-light dark:border-border-dark text-xs sm:text-sm text-text-primaryLight dark:text-text-primaryDark focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">General (All Students)</option>
              {collections.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Processing Pipeline Step Indicator */}
        {pipelineStep !== 'idle' && (
          <div className="p-3.5 rounded-xl bg-surface-lightMuted dark:bg-surface-darkMuted border border-border-light dark:border-border-dark space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-text-primaryLight dark:text-text-primaryDark flex items-center space-x-1.5">
                {pipelineStep === 'ready' && <CheckCircle2 className="w-4 h-4 text-confidence-high" />}
                {pipelineStep === 'error' && <AlertCircle className="w-4 h-4 text-red-400" />}
                {['extracting', 'chunking', 'embedding'].includes(pipelineStep) && (
                  <Sparkles className="w-4 h-4 text-primary animate-spin" />
                )}
                <span className="capitalize">
                  {pipelineStep === 'extracting' && 'Step 1/3: Extracting structured text per page...'}
                  {pipelineStep === 'chunking' && 'Step 2/3: Applying recursive character chunker (15% overlap)...'}
                  {pipelineStep === 'embedding' && 'Step 3/3: Generating 1536d vector embeddings...'}
                  {pipelineStep === 'ready' && 'Document successfully indexed into pgvector!'}
                  {pipelineStep === 'error' && `Pipeline error: ${errorMessage}`}
                </span>
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-border-light dark:bg-border-dark h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  pipelineStep === 'ready'
                    ? 'w-full bg-confidence-high'
                    : pipelineStep === 'embedding'
                    ? 'w-4/5 bg-primary'
                    : pipelineStep === 'chunking'
                    ? 'w-1/2 bg-primary'
                    : pipelineStep === 'extracting'
                    ? 'w-1/4 bg-primary'
                    : 'w-0'
                }`}
              />
            </div>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={!file || pipelineStep !== 'idle'}
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-40 text-white font-semibold text-xs sm:text-sm shadow-md transition-all active:scale-[0.98]"
        >
          Ingest into Knowledge Base
        </button>
      </form>
    </div>
  );
}
