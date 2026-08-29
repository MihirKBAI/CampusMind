'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { SourceViewerModal } from './SourceViewerModal';
import {
  Message,
  Conversation,
  MessageSource,
  SuggestedQuestion,
} from '@/types';
import { Download, RefreshCw, Share2 } from 'lucide-react';

interface ChatInterfaceProps {
  initialDepartment?: string;
}

export function ChatInterface({ initialDepartment = 'General' }: ChatInterfaceProps) {
  const [department, setDepartment] = useState(initialDepartment);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSource, setSelectedSource] = useState<MessageSource | null>(null);
  const [suggestedQuestions, setSuggestedQuestions] = useState<SuggestedQuestion[]>([]);

  // Load conversations and suggested questions on mount
  useEffect(() => {
    fetchConversations();
    fetchSuggestedQuestions(department);
  }, [department]);

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/conversations');
      const data = await res.json();
      if (data.conversations) {
        setConversations(data.conversations);
      }
    } catch (e) {
      console.error('Error fetching conversations:', e);
    }
  };

  const fetchSuggestedQuestions = async (dept: string) => {
    try {
      const res = await fetch(`/api/suggested-questions?department=${encodeURIComponent(dept)}`);
      const data = await res.json();
      if (data.questions) {
        setSuggestedQuestions(data.questions);
      }
    } catch (e) {
      console.error('Error fetching suggested questions:', e);
    }
  };

  const handleSelectConversation = async (id: string) => {
    setActiveConversationId(id);
    setIsLoading(true);
    try {
      const res = await fetch(`/api/conversations/${id}`);
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
      }
    } catch (e) {
      console.error('Error loading conversation:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      await fetch(`/api/conversations/${id}`, { method: 'DELETE' });
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConversationId === id) {
        handleNewChat();
      }
    } catch (e) {
      console.error('Error deleting conversation:', e);
    }
  };

  const handleSendMessage = async (text: string) => {
    const userMsg: Message = {
      id: `temp-${Date.now()}`,
      conversation_id: activeConversationId || 'temp',
      role: 'user',
      content: text,
      sources: null,
      confidence_score: null,
      created_at: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          conversationId: activeConversationId || undefined,
          department,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to send message');
      }

      if (!activeConversationId && data.conversationId) {
        setActiveConversationId(data.conversationId);
        fetchConversations();
      }

      const assistantMsg: Message = {
        id: data.messageId || `asst-${Date.now()}`,
        conversation_id: data.conversationId || activeConversationId || 'conv-1',
        role: 'assistant',
        content: data.answer,
        sources: data.sources || [],
        confidence_score: data.confidence,
        created_at: data.created_at || new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        conversation_id: activeConversationId || 'temp',
        role: 'assistant',
        content: `Error: ${err.message || 'Could not retrieve answer. Please try again.'}`,
        sources: null,
        confidence_score: null,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFeedback = async (messageId: string, rating: 'up' | 'down') => {
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId, rating }),
      });
    } catch (e) {
      console.error('Error submitting feedback:', e);
    }
  };

  const handleExportChat = () => {
    if (messages.length === 0) return;
    let md = `# CampusMind Conversation Export\n\nDate: ${new Date().toLocaleString()}\nDepartment: ${department}\n\n---\n\n`;
    messages.forEach((m) => {
      md += `### ${m.role === 'user' ? 'Student' : 'CampusMind Assistant'}\n${m.content}\n\n`;
      if (m.sources && m.sources.length > 0) {
        md += `**Sources:**\n`;
        m.sources.forEach((s) => {
          md += `- ${s.title}${s.page ? ` (Page ${s.page})` : ''} - Similarity: ${Math.round(s.similarity * 100)}%\n`;
        });
        md += `\n`;
      }
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campusmind_chat_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background-light dark:bg-background-dark text-text-primaryLight dark:text-text-primaryDark">
      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onNewChat={handleNewChat}
        onDeleteConversation={handleDeleteConversation}
      />

      {/* Main Chat Container */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72">
        {/* Header */}
        <Header
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          selectedDepartment={department}
          onSelectDepartment={(dept) => {
            setDepartment(dept);
            localStorage.setItem('campusmind_department', dept);
          }}
        />

        {/* Action bar if active messages exist */}
        {messages.length > 0 && (
          <div className="px-4 py-2 border-b border-border-light dark:border-border-dark flex items-center justify-between text-xs text-text-muted bg-surface-lightMuted/30 dark:bg-surface-darkMuted/20">
            <span className="font-medium">
              {messages.filter((m) => m.role === 'user').length} queries in this session
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleExportChat}
                className="flex items-center space-x-1 hover:text-text-primaryDark px-2 py-1 rounded hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted transition-colors"
                title="Export conversation as Markdown"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export MD</span>
              </button>
              <button
                onClick={handleNewChat}
                className="flex items-center space-x-1 hover:text-text-primaryDark px-2 py-1 rounded hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted transition-colors"
                title="Clear current view"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        )}

        {/* Message List */}
        <MessageList
          messages={messages}
          isLoading={isLoading}
          onOpenSource={(src) => setSelectedSource(src)}
          onFeedback={handleFeedback}
          suggestedQuestions={suggestedQuestions}
          onSelectSuggestedQuestion={(q) => handleSendMessage(q)}
          department={department}
        />

        {/* Chat Input Bar */}
        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </div>

      {/* Source Excerpt Modal */}
      <SourceViewerModal
        source={selectedSource}
        onClose={() => setSelectedSource(null)}
      />
    </div>
  );
}
