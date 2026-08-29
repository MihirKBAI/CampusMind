'use client';

import React from 'react';
import {
  MessageSquare,
  Plus,
  Trash2,
  X,
  BookOpen,
  FileText,
  Sparkles,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { Conversation } from '@/types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onDeleteConversation: (id: string) => void;
}

export function Sidebar({
  isOpen,
  onClose,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
}: SidebarProps) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-16 bottom-0 left-0 z-30 w-72 bg-surface-light dark:bg-surface-dark border-r border-border-light dark:border-border-dark flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* New Chat Button */}
        <div className="p-4 border-b border-border-light dark:border-border-dark">
          <button
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 1024) onClose();
            }}
            className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white font-medium text-sm shadow-md transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span>New Conversation</span>
          </button>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            Recent Conversations
          </div>

          {conversations.length === 0 ? (
            <div className="text-center py-8 px-4 text-xs text-text-muted">
              No conversations yet. Ask a question to start.
            </div>
          ) : (
            conversations.map((conv) => {
              const isActive = conv.id === activeConversationId;
              return (
                <div
                  key={conv.id}
                  className={`group relative flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-primary/10 text-primary border border-primary/20'
                      : 'hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted text-text-muted hover:text-text-primaryDark'
                  }`}
                  onClick={() => {
                    onSelectConversation(conv.id);
                    if (window.innerWidth < 1024) onClose();
                  }}
                >
                  <div className="flex items-center space-x-2.5 truncate pr-6">
                    <MessageSquare className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{conv.title || 'Untitled Chat'}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteConversation(conv.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 text-text-muted transition-opacity"
                    title="Delete chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="p-3.5 border-t border-border-light dark:border-border-dark text-[11px] text-text-muted bg-surface-lightMuted/50 dark:bg-surface-darkMuted/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-confidence-high animate-pulse" />
              <span>Vector DB: Online</span>
            </span>
            <span className="font-mono text-[10px]">pgvector 1536d</span>
          </div>
          <p className="text-[10px] text-text-muted leading-tight">
            Strict RAG Mode: Answers are grounded 100% in college knowledge base chunks (threshold ≥ 0.75).
          </p>
        </div>
      </aside>
    </>
  );
}
