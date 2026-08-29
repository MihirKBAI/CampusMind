'use client';

import React from 'react';
import { X, FileText, ExternalLink, Sparkles, Percent, Bookmark } from 'lucide-react';
import { MessageSource } from '@/types';

interface SourceViewerModalProps {
  source: MessageSource | null;
  onClose: () => void;
}

export function SourceViewerModal({ source, onClose }: SourceViewerModalProps) {
  if (!source) return null;

  const similarityPercent = Math.round((source.similarity || 0) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-2xl p-5 sm:p-6 shadow-soft-dark space-y-4 max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-border-light dark:border-border-dark pb-3.5">
          <div className="flex items-start space-x-3">
            <div className="p-2.5 rounded-xl bg-secondary/15 text-secondary flex-shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-heading font-bold text-text-primaryLight dark:text-text-primaryDark">
                {source.title}
              </h3>
              <div className="flex items-center space-x-2 mt-1">
                {source.page && (
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface-lightMuted dark:bg-surface-darkMuted text-text-muted border border-border-light dark:border-border-dark">
                    Page {source.page}
                  </span>
                )}
                {source.category && (
                  <span className="text-[11px] px-2 py-0.5 rounded bg-primary/10 text-primary font-medium">
                    {source.category}
                  </span>
                )}
                <span className="flex items-center space-x-1 text-[11px] text-confidence-high font-semibold">
                  <Sparkles className="w-3 h-3" />
                  <span>{similarityPercent}% match</span>
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted text-text-muted hover:text-text-primaryDark transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content with Monospace citations and source highlighting */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          <div className="text-xs font-semibold text-text-muted flex items-center space-x-1.5">
            <Bookmark className="w-3.5 h-3.5 text-secondary" />
            <span>Retrieved Vector Chunk Excerpt (Ground Truth):</span>
          </div>

          <div className="p-4 rounded-xl bg-surface-lightMuted/80 dark:bg-surface-darkMuted/60 border border-border-light dark:border-border-dark text-xs sm:text-sm text-text-primaryLight dark:text-text-primaryDark font-normal leading-relaxed whitespace-pre-wrap selection:bg-secondary/30">
            {source.chunkText}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-border-light dark:border-border-dark pt-3 flex items-center justify-between text-[11px] text-text-muted">
          <span>Source verification: pgvector cosine similarity</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-surface-lightMuted dark:bg-surface-darkMuted hover:bg-primary/20 text-text-primaryLight dark:text-text-primaryDark font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
