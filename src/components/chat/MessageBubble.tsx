'use client';

import React, { useState } from 'react';
import {
  ThumbsUp,
  ThumbsDown,
  FileText,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Sparkles,
  Bot,
  User,
  AlertCircle,
} from 'lucide-react';
import { Message, MessageSource } from '@/types';

interface MessageBubbleProps {
  message: Message;
  onOpenSource: (source: MessageSource) => void;
  onFeedback: (messageId: string, rating: 'up' | 'down') => void;
}

export function MessageBubble({
  message,
  onOpenSource,
  onFeedback,
}: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState<'up' | 'down' | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFeedback = (rating: 'up' | 'down') => {
    setFeedbackGiven(rating);
    onFeedback(message.id, rating);
  };

  const handleSpeak = () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(message.content);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // Confidence color dot
  const confidence = message.confidence_score || 0;
  const isRefusal = message.content.includes("I couldn't find that in the college's uploaded documents");
  let confidenceDotColor = 'bg-confidence-low'; // amber 0.75 - 0.85
  let confidenceLabel = 'Moderate Match (75-85%)';

  if (isRefusal || confidence < 0.75) {
    confidenceDotColor = 'bg-text-muted';
    confidenceLabel = 'No high-confidence match found';
  } else if (confidence >= 0.85) {
    confidenceDotColor = 'bg-confidence-high'; // green >= 0.85
    confidenceLabel = 'High Confidence (≥85% Match)';
  }

  return (
    <div
      className={`flex w-full ${
        isUser ? 'justify-end' : 'justify-start'
      } py-2 transition-all duration-150 transform translate-y-0 ease-out`}
    >
      <div
        className={`flex items-start space-x-2.5 max-w-[90%] sm:max-w-[80%] ${
          isUser ? 'flex-row-reverse space-x-reverse' : 'flex-row'
        }`}
      >
        {/* Avatar */}
        <div
          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold shadow-sm ${
            isUser
              ? 'bg-primary text-white'
              : 'bg-surface-lightMuted dark:bg-surface-darkMuted text-primary border border-border-light dark:border-border-dark'
          }`}
        >
          {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4 text-primary" />}
        </div>

        {/* Message Card */}
        <div className="flex flex-col space-y-1.5 min-w-0">
          <div
            className={`p-3.5 sm:p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-sm break-words ${
              isUser
                ? 'bg-primary text-white rounded-tr-none font-normal'
                : 'bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark text-text-primaryLight dark:text-text-primaryDark rounded-tl-none font-normal'
            }`}
          >
            {/* Answer Content */}
            <div className="whitespace-pre-wrap leading-relaxed space-y-2">
              {message.content}
            </div>

            {/* Citations & Sources Row (Assistant Only per Section 6.4) */}
            {!isUser && message.sources && message.sources.length > 0 && (
              <div className="mt-3.5 pt-3 border-t border-border-light dark:border-border-dark space-y-2">
                <div className="flex items-center space-x-2">
                  {/* Confidence Dot Indicator */}
                  <span
                    className={`w-2 h-2 rounded-full ${confidenceDotColor} flex-shrink-0`}
                    title={`Retrieval Confidence: ${confidenceLabel}`}
                  />
                  <span className="text-[11px] font-semibold text-text-muted">
                    Sources ({message.sources.length}):
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {message.sources.map((src, idx) => (
                    <button
                      key={idx}
                      onClick={() => onOpenSource(src)}
                      className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-secondary/10 dark:bg-secondary/15 hover:bg-secondary/25 border border-secondary/30 text-secondary-hover dark:text-secondary text-[11px] font-medium transition-all active:scale-[0.97]"
                      title="Click to view verified source chunk"
                    >
                      <FileText className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate max-w-[160px] sm:max-w-[200px]">{src.title}</span>
                      {src.page && (
                        <span className="font-mono text-[10px] opacity-85">p.{src.page}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Row for Assistant Messages (👍/👎, Speak, Copy) */}
          {!isUser && (
            <div className="flex items-center space-x-1 pl-1 text-text-muted text-[11px]">
              {/* Feedback Thumb Up */}
              <button
                onClick={() => handleFeedback('up')}
                className={`p-1 rounded hover:text-text-primaryDark hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted transition-colors ${
                  feedbackGiven === 'up' ? 'text-confidence-high font-bold' : ''
                }`}
                title="Helpful answer"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
              </button>

              {/* Feedback Thumb Down */}
              <button
                onClick={() => handleFeedback('down')}
                className={`p-1 rounded hover:text-text-primaryDark hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted transition-colors ${
                  feedbackGiven === 'down' ? 'text-red-400 font-bold' : ''
                }`}
                title="Not helpful"
              >
                <ThumbsDown className="w-3.5 h-3.5" />
              </button>

              {/* Copy */}
              <button
                onClick={handleCopy}
                className="p-1 rounded hover:text-text-primaryDark hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted transition-colors ml-1"
                title="Copy text"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-confidence-high" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              {/* Text to Speech */}
              <button
                onClick={handleSpeak}
                className={`p-1 rounded hover:text-text-primaryDark hover:bg-surface-lightMuted dark:hover:bg-surface-darkMuted transition-colors ${
                  isSpeaking ? 'text-primary animate-pulse' : ''
                }`}
                title={isSpeaking ? 'Stop speech' : 'Read aloud'}
              >
                {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>

              {/* Timestamp */}
              <span className="text-[10px] text-text-muted/70 pl-2">
                {new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
