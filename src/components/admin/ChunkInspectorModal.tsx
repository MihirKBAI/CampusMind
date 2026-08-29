'use client';

import React from 'react';
import { X, Layers, Database, Hash, FileCode } from 'lucide-react';
import { Document, DocumentChunk } from '@/types';

interface ChunkInspectorModalProps {
  document: Document | null;
  chunks: DocumentChunk[];
  onClose: () => void;
}

export function ChunkInspectorModal({
  document,
  chunks,
  onClose,
}: ChunkInspectorModalProps) {
  if (!document) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-2xl p-5 sm:p-6 shadow-soft-dark space-y-4 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border-light dark:border-border-dark pb-3">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                Vector Chunks Inspector
              </span>
              <span className="text-xs text-text-muted">
                {chunks.length} total chunks generated
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-heading font-bold text-text-primaryLight dark:text-text-primaryDark">
              {document.title}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted text-text-muted hover:text-text-primaryDark transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chunks List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-2">
          {chunks.length === 0 ? (
            <div className="text-center py-12 text-sm text-text-muted">
              No chunks indexed yet for this document.
            </div>
          ) : (
            chunks.map((chunk, idx) => (
              <div
                key={chunk.id || idx}
                className="p-4 rounded-xl bg-surface-lightMuted/60 dark:bg-surface-darkMuted/50 border border-border-light dark:border-border-dark space-y-2.5 hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center justify-between text-xs text-text-muted">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-semibold px-2 py-0.5 rounded bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark text-text-primaryLight dark:text-text-primaryDark">
                      Chunk #{chunk.chunk_index + 1}
                    </span>
                    {chunk.page_number && (
                      <span className="font-mono text-[11px]">Page {chunk.page_number}</span>
                    )}
                    {chunk.token_count && (
                      <span className="font-mono text-[11px]">~{chunk.token_count} tokens</span>
                    )}
                  </div>

                  <span className="font-mono text-[10px] text-text-muted/80">
                    vector(1536) ready
                  </span>
                </div>

                <div className="text-xs text-text-primaryLight dark:text-text-primaryDark leading-relaxed whitespace-pre-wrap font-sans bg-surface-light dark:bg-surface-dark p-3 rounded-lg border border-border-light/60 dark:border-border-dark/60">
                  {chunk.content}
                </div>

                {chunk.embedding && chunk.embedding.length > 0 && (
                  <div className="text-[10px] font-mono text-text-muted/70 truncate">
                    Embedding sample: [{chunk.embedding.slice(0, 5).map((n) => n.toFixed(4)).join(', ')}, ...]
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-border-light dark:border-border-dark pt-3 flex justify-between items-center text-xs text-text-muted">
          <span>HNSW Vector Index Cosine Distance</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white font-medium text-xs transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
