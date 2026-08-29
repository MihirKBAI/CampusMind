'use client';

import React from 'react';
import {
  BarChart3,
  TrendingUp,
  ThumbsUp,
  ThumbsDown,
  FileCheck,
  HelpCircle,
  AlertCircle,
  Database,
} from 'lucide-react';
import { AnalyticsData } from '@/types';

interface AnalyticsViewProps {
  data: AnalyticsData | null;
}

export function AnalyticsView({ data }: AnalyticsViewProps) {
  if (!data) {
    return (
      <div className="text-center py-12 text-xs text-text-muted">
        Loading RAG performance analytics...
      </div>
    );
  }

  const feedbackTotal = data.positiveFeedbackCount + data.negativeFeedbackCount;
  const satisfactionRate =
    feedbackTotal > 0
      ? Math.round((data.positiveFeedbackCount / feedbackTotal) * 100)
      : 100;

  return (
    <div className="space-y-6">
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Queries */}
        <div className="p-5 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-sm space-y-2">
          <div className="flex items-center justify-between text-text-muted text-xs">
            <span className="font-semibold uppercase tracking-wider">Total Questions</span>
            <BarChart3 className="w-4 h-4 text-primary" />
          </div>
          <div className="text-2xl sm:text-3xl font-heading font-bold text-text-primaryLight dark:text-text-primaryDark">
            {data.totalQueries}
          </div>
          <p className="text-[11px] text-text-muted">Student RAG queries served</p>
        </div>

        {/* Avg Confidence */}
        <div className="p-5 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-sm space-y-2">
          <div className="flex items-center justify-between text-text-muted text-xs">
            <span className="font-semibold uppercase tracking-wider">Avg Similarity</span>
            <TrendingUp className="w-4 h-4 text-confidence-high" />
          </div>
          <div className="text-2xl sm:text-3xl font-heading font-bold text-confidence-high">
            {Math.round(data.averageConfidence * 100)}%
          </div>
          <p className="text-[11px] text-text-muted">Cosine similarity threshold ≥ 75%</p>
        </div>

        {/* User Satisfaction */}
        <div className="p-5 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-sm space-y-2">
          <div className="flex items-center justify-between text-text-muted text-xs">
            <span className="font-semibold uppercase tracking-wider">Satisfaction</span>
            <ThumbsUp className="w-4 h-4 text-secondary" />
          </div>
          <div className="text-2xl sm:text-3xl font-heading font-bold text-secondary">
            {satisfactionRate}%
          </div>
          <div className="flex items-center space-x-2 text-[11px] text-text-muted">
            <span className="text-confidence-high">+{data.positiveFeedbackCount} up</span>
            <span>•</span>
            <span className="text-red-400">-{data.negativeFeedbackCount} down</span>
          </div>
        </div>

        {/* KB Documents */}
        <div className="p-5 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-sm space-y-2">
          <div className="flex items-center justify-between text-text-muted text-xs">
            <span className="font-semibold uppercase tracking-wider">Vectors Indexed</span>
            <Database className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-heading font-bold text-text-primaryLight dark:text-text-primaryDark">
            {data.totalChunks}
          </div>
          <p className="text-[11px] text-text-muted">Across {data.totalDocuments} verified documents</p>
        </div>
      </div>

      {/* Category Breakdown & Unanswered Queries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="p-5 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-sm space-y-4">
          <h4 className="text-sm font-heading font-bold text-text-primaryLight dark:text-text-primaryDark flex items-center space-x-2">
            <FileCheck className="w-4 h-4 text-primary" />
            <span>Document Distribution by Category</span>
          </h4>

          <div className="space-y-2.5">
            {data.categoryBreakdown.length === 0 ? (
              <p className="text-xs text-text-muted">No documents categorized yet.</p>
            ) : (
              data.categoryBreakdown.map((cat) => {
                const percent = Math.round((cat.count / Math.max(1, data.totalDocuments)) * 100);
                return (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="capitalize text-text-primaryLight dark:text-text-primaryDark">
                        {cat.category.replace('_', ' ')}
                      </span>
                      <span className="text-text-muted font-mono">{cat.count} docs ({percent}%)</span>
                    </div>
                    <div className="w-full bg-surface-lightMuted dark:bg-surface-darkMuted h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-primary h-full rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Unanswered / Low Confidence Queries */}
        <div className="p-5 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-sm space-y-4">
          <h4 className="text-sm font-heading font-bold text-text-primaryLight dark:text-text-primaryDark flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-secondary" />
            <span>Knowledge Gap Inquiries (&lt; 0.75 Similarity)</span>
          </h4>

          <p className="text-xs text-text-muted">
            Questions where the student was given the refusal message. Upload corresponding documents to fill these gaps.
          </p>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {data.unansweredQueries.length === 0 ? (
              <div className="p-4 rounded-xl bg-surface-lightMuted/60 dark:bg-surface-darkMuted/40 text-center text-xs text-text-muted">
                No unanswered queries reported. All incoming questions matched college documents!
              </div>
            ) : (
              data.unansweredQueries.map((q, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-surface-lightMuted/80 dark:bg-surface-darkMuted/60 border border-border-light dark:border-border-dark text-xs space-y-1"
                >
                  <div className="font-medium text-text-primaryLight dark:text-text-primaryDark">
                    &ldquo;{q.question}&rdquo;
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-text-muted">
                    <span>Similarity: {Math.round(q.confidence * 100)}%</span>
                    <span>{new Date(q.created_at).toLocaleString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
