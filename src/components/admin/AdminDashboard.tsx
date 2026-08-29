'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Shield,
  FileText,
  UploadCloud,
  BarChart3,
  ArrowLeft,
  Sun,
  Moon,
  Layers,
  Database,
  RefreshCw,
  Plus,
} from 'lucide-react';
import { useTheme } from '@/components/layout/ThemeProvider';
import { DocumentTable } from './DocumentTable';
import { DocumentUploader } from './DocumentUploader';
import { ChunkInspectorModal } from './ChunkInspectorModal';
import { AnalyticsView } from './AnalyticsView';
import { Document, Collection, DocumentChunk, AnalyticsData } from '@/types';

export function AdminDashboard() {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<'documents' | 'upload' | 'analytics'>('documents');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [inspectingDoc, setInspectingDoc] = useState<Document | null>(null);
  const [inspectingChunks, setInspectingChunks] = useState<DocumentChunk[]>([]);

  useEffect(() => {
    fetchDocuments();
    fetchAnalytics();
  }, []);

  const fetchDocuments = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/documents');
      const data = await res.json();
      if (data.documents) {
        setDocuments(data.documents);
      }
      if (data.collections) {
        setCollections(data.collections);
      }
    } catch (e) {
      console.error('Error fetching documents:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/admin/analytics', {
        headers: { 'x-admin-override': 'true' },
      });
      const data = await res.json();
      setAnalytics(data);
    } catch (e) {
      console.error('Error fetching analytics:', e);
    }
  };

  const handleInspect = async (doc: Document) => {
    setInspectingDoc(doc);
    try {
      const res = await fetch(`/api/documents/${doc.id}`);
      const data = await res.json();
      setInspectingChunks(data.chunks || []);
    } catch (e) {
      console.error('Error inspecting chunks:', e);
    }
  };

  const handleReprocess = async (docId: string) => {
    try {
      await fetch(`/api/documents/${docId}/reprocess`, {
        method: 'POST',
        headers: { 'x-admin-override': 'true' },
      });
      fetchDocuments();
      fetchAnalytics();
    } catch (e) {
      console.error('Error reprocessing document:', e);
    }
  };

  const handleDelete = async (docId: string) => {
    if (!confirm('Are you sure you want to delete this document and all its vector chunks?')) return;
    try {
      await fetch(`/api/documents/${docId}`, {
        method: 'DELETE',
        headers: { 'x-admin-override': 'true' },
      });
      fetchDocuments();
      fetchAnalytics();
    } catch (e) {
      console.error('Error deleting document:', e);
    }
  };

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark text-text-primaryLight dark:text-text-primaryDark flex flex-col">
      {/* Admin Header */}
      <header className="h-16 border-b border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark px-4 sm:px-8 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center space-x-3">
          <Link
            href="/"
            className="p-2 rounded-lg hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted text-text-muted hover:text-text-primaryDark transition-colors flex items-center space-x-1.5 text-xs font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back to Student Chat</span>
          </Link>

          <div className="h-4 w-px bg-border-light dark:bg-border-dark hidden sm:block" />

          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded-lg bg-primary/15 text-primary">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-heading font-bold text-sm sm:text-base">
                Knowledge Base Admin Portal
              </h1>
              <p className="text-[10px] text-text-muted">
                Ashgrove Institute of Technology (AIT)
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              fetchDocuments();
              fetchAnalytics();
            }}
            className="p-2 rounded-lg hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted text-text-muted hover:text-text-primaryDark transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted text-text-muted hover:text-text-primaryDark transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-secondary" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex items-center space-x-2 border-b border-border-light dark:border-border-dark pb-3">
          <button
            onClick={() => setActiveTab('documents')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === 'documents'
                ? 'bg-primary text-white shadow-sm'
                : 'text-text-muted hover:text-text-primaryDark hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Documents ({documents.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('upload')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === 'upload'
                ? 'bg-primary text-white shadow-sm'
                : 'text-text-muted hover:text-text-primaryDark hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload New Document</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === 'analytics'
                ? 'bg-primary text-white shadow-sm'
                : 'text-text-muted hover:text-text-primaryDark hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>RAG Performance & Analytics</span>
          </button>
        </div>

        {/* Tab Views */}
        {activeTab === 'documents' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-heading font-bold text-text-primaryLight dark:text-text-primaryDark">
                  Indexed Knowledge Documents
                </h2>
                <p className="text-xs text-text-muted">
                  All documents actively chunked and queryable via pgvector cosine similarity.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('upload')}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-semibold transition-all shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Upload Document</span>
              </button>
            </div>

            <DocumentTable
              documents={documents}
              collections={collections}
              onInspect={handleInspect}
              onReprocess={handleReprocess}
              onDelete={handleDelete}
              isLoading={isLoading}
            />
          </div>
        )}

        {activeTab === 'upload' && (
          <DocumentUploader
            collections={collections}
            onUploadSuccess={() => {
              fetchDocuments();
              fetchAnalytics();
              setActiveTab('documents');
            }}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView data={analytics} />
        )}
      </main>

      {/* Chunk Inspector Modal */}
      <ChunkInspectorModal
        document={inspectingDoc}
        chunks={inspectingChunks}
        onClose={() => setInspectingDoc(null)}
      />
    </div>
  );
}
