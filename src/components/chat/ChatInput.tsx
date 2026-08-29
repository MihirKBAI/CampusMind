'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, CornerDownLeft, Sparkles } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

export function ChatInput({ onSendMessage, isLoading }: ChatInputProps) {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
    }
  }, []);

  const handleToggleVoice = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error('Speech recognition start error:', err);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
  };

  return (
    <div className="p-3 sm:p-4 bg-surface-light/80 dark:bg-surface-dark/80 backdrop-blur border-t border-border-light dark:border-border-dark sticky bottom-0 z-20">
      <div className="max-w-3xl mx-auto flex items-end space-x-2 bg-surface-light dark:bg-surface-darkMuted border border-border-light dark:border-border-dark rounded-2xl p-2 shadow-sm focus-within:ring-2 focus-within:ring-primary/40 transition-all">
        {/* Voice Input Button */}
        <button
          type="button"
          onClick={handleToggleVoice}
          className={`p-2 rounded-xl transition-colors ${
            isListening
              ? 'bg-red-500/20 text-red-500 animate-pulse'
              : 'hover:bg-surface-lightMuted dark:hover:bg-surface-dark text-text-muted hover:text-primary'
          }`}
          title={isListening ? 'Stop listening' : 'Voice input (Speech to text)'}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        {/* Text Area */}
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything about admissions, fees, syllabus, curfews, placements..."
          rows={1}
          disabled={isLoading}
          className="flex-1 bg-transparent text-xs sm:text-sm text-text-primaryLight dark:text-text-primaryDark placeholder-text-muted resize-none focus:outline-none max-h-36 py-1.5 px-2"
        />

        {/* Submit Button */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!input.trim() || isLoading}
          className="p-2 rounded-xl bg-primary hover:bg-primary-hover disabled:opacity-40 disabled:hover:bg-primary text-white shadow-sm transition-all active:scale-[0.95] flex-shrink-0"
          title="Send question (Enter)"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center justify-center space-x-2 text-[10px] text-text-muted mt-2">
        <span>Press <kbd className="px-1 py-0.5 rounded bg-surface-lightMuted dark:bg-surface-darkMuted border border-border-light dark:border-border-dark font-mono text-[9px]">Enter</kbd> to send, <kbd className="px-1 py-0.5 rounded bg-surface-lightMuted dark:bg-surface-darkMuted border border-border-light dark:border-border-dark font-mono text-[9px]">Shift+Enter</kbd> for newline</span>
      </div>
    </div>
  );
}
