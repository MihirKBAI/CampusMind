'use client';

import React from 'react';
import {
  FileText,
  Trash2,
  RefreshCw,
  Eye,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Layers,
  Calendar,
} from 'lucide-react';
import { Document, Collection } from '@/types';

interface DocumentTableProps {
  documents: Document[];
  collections: Collection[];
  onInspect: (doc: Document) => void;
  onReprocess: (docId: string) => void;
  onDelete: (docId: string) => void;
  isLoading: boolean;
}

export function DocumentTable({
  documents,
  collections,
  onInspect,
  onReprocess,
  onDelete,
  isLoading,
}: DocumentTableProps) {
  const getCollectionName = (colId: string | null) => {
    if (!colId) return 'General';
    const found = collections.find((c) => c.id === colId);
    return found ? found.name : colId;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ready':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-confidence-high/15 text-confidence-high border border-confidence-high/30">
            <CheckCircle2 className="w-3 h-3" />
            <span>Ready</span>
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-secondary/15 text-secondary border border-secondary/30 animate-pulse">
            <Clock className="w-3 h-3" />
            <span>Processing</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-red-500/15 text-red-400 border border-red-500/30">
            <AlertTriangle className="w-3 h-3" />
            <span>Failed</span>
          </span>
        );
    }
  };

  return (
    <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-2xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-surface-lightMuted dark:bg-surface-darkMuted text-text-muted uppercase text-[10px] tracking-wider border-b border-border-light dark:border-border-dark">
            <tr>
              <th className="py-3.5 px-4 font-semibold">Document Title</th>
              <th className="py-3.5 px-4 font-semibold">Category</th>
              <th className="py-3.5 px-4 font-semibold hidden md:table-cell">Collection</th>
              <th className="py-3.5 px-4 font-semibold">Version</th>
              <th className="py-3.5 px-4 font-semibold">Status</th>
              <th className="py-3.5 px-4 font-semibold hidden sm:table-cell">Chunks</th>
              <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light dark:divide-border-dark text-text-primaryLight dark:text-text-primaryDark">
            {documents.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-12 text-xs text-text-muted">
                  No documents in the knowledge base yet. Upload one above.
                </td>
              </tr>
            ) : (
              documents.map((doc) => (
                <tr
                  key={doc.id}
                  className="hover:bg-surface-lightMuted/40 dark:hover:bg-surface-darkMuted/30 transition-colors"
                >
                  {/* Title */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center space-x-2.5">
                      <div className="p-2 rounded-lg bg-primary/10 text-primary flex-shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-xs sm:text-sm">{doc.title}</div>
                        <div className="text-[10px] font-mono text-text-muted uppercase">
                          {doc.file_type} • {new Date(doc.created_at).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="py-3.5 px-4">
                    <span className="capitalize px-2 py-0.5 rounded bg-surface-lightMuted dark:bg-surface-darkMuted text-text-muted border border-border-light dark:border-border-dark text-xs">
                      {doc.category.replace('_', ' ')}
                    </span>
                  </td>

                  {/* Collection */}
                  <td className="py-3.5 px-4 hidden md:table-cell text-xs text-text-muted">
                    {getCollectionName(doc.collection_id)}
                  </td>

                  {/* Version */}
                  <td className="py-3.5 px-4 font-mono text-xs">
                    v{doc.version}
                  </td>

                  {/* Status */}
                  <td className="py-3.5 px-4">
                    {getStatusBadge(doc.status)}
                  </td>

                  {/* Chunks */}
                  <td className="py-3.5 px-4 hidden sm:table-cell font-mono text-xs text-text-muted">
                    {doc.chunk_count !== undefined ? `${doc.chunk_count} chunks` : '-'}
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end space-x-1.5">
                      {/* Inspect Chunks */}
                      <button
                        onClick={() => onInspect(doc)}
                        className="p-1.5 rounded-lg hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted text-text-muted hover:text-primary transition-colors"
                        title="Inspect Vector Chunks"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {/* Reprocess */}
                      <button
                        onClick={() => onReprocess(doc.id)}
                        className="p-1.5 rounded-lg hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted text-text-muted hover:text-secondary transition-colors"
                        title="Reprocess & Re-embed Document"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>

                      {/* Delete with Cascade */}
                      <button
                        onClick={() => onDelete(doc.id)}
                        className="p-1.5 rounded-lg hover:bg-red-500/15 text-text-muted hover:text-red-400 transition-colors"
                        title="Delete Document & Chunks"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
