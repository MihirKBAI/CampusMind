'use client';

import React, { useEffect, useRef } from 'react';
import { Message, MessageSource, SuggestedQuestion } from '@/types';
import { MessageBubble } from './MessageBubble';
import { SuggestedQuestions } from './SuggestedQuestions';
import { GraduationCap, Sparkles, ShieldCheck } from 'lucide-react';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  onOpenSource: (source: MessageSource) => void;
  onFeedback: (messageId: string, rating: 'up' | 'down') => void;
  suggestedQuestions: SuggestedQuestion[];
  onSelectSuggestedQuestion: (question: string) => void;
  department: string;
}

export function MessageList({
  messages,
  isLoading,
  onOpenSource,
  onFeedback,
  suggestedQuestions,
  onSelectSuggestedQuestion,
  department,
}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 space-y-3">
      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4 max-w-xl mx-auto px-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shadow-inner">
            <GraduationCap className="w-7 h-7" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-heading font-bold text-text-primaryLight dark:text-text-primaryDark">
              How can I assist your college queries today?
            </h2>
            <p className="text-xs text-text-muted max-w-md mx-auto">
              Ask about admissions, fee schedules, hostel curfews, exam dates, placements, or library rules.
            </p>
          </div>

          {/* Suggested Questions */}
          <SuggestedQuestions
            questions={suggestedQuestions}
            onSelectQuestion={onSelectSuggestedQuestion}
            department={department}
          />
        </div>
      ) : (
        <>
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              onOpenSource={onOpenSource}
              onFeedback={onFeedback}
            />
          ))}

          {/* 3-Dot Pulse Typing / Retrieving Indicator (Section 6.3) */}
          {isLoading && (
            <div className="flex items-center space-x-2 p-3.5 max-w-[120px] rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark text-primary">
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce" />
            </div>
          )}
        </>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
