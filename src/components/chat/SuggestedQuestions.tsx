'use client';

import React from 'react';
import { Sparkles, HelpCircle } from 'lucide-react';
import { SuggestedQuestion } from '@/types';

interface SuggestedQuestionsProps {
  questions: SuggestedQuestion[];
  onSelectQuestion: (question: string) => void;
  department: string;
}

export function SuggestedQuestions({
  questions,
  onSelectQuestion,
  department,
}: SuggestedQuestionsProps) {
  if (questions.length === 0) return null;

  return (
    <div className="w-full max-w-2xl mx-auto my-6 px-4 space-y-3">
      <div className="flex items-center space-x-2 text-xs font-semibold text-text-muted">
        <Sparkles className="w-3.5 h-3.5 text-secondary" />
        <span>Suggested questions {department !== 'General' ? `for ${department}` : ''}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {questions.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelectQuestion(item.question)}
            className="flex items-start text-left space-x-2.5 p-3 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark hover:border-primary/50 dark:hover:border-primary/50 text-xs text-text-primaryLight dark:text-text-primaryDark shadow-sm hover:shadow transition-all duration-100 active:scale-[0.97] group"
          >
            <HelpCircle className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
            <span className="leading-snug font-medium">{item.question}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
