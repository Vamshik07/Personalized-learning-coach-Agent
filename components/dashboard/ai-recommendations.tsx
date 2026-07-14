'use client';

import { AIRecommendation } from '@prisma/client';
import { Lightbulb, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface AIRecommendationsProps {
  recommendations: AIRecommendation[];
}

export function AIRecommendations({ recommendations }: AIRecommendationsProps) {
  if (recommendations.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
        <div className="flex items-start gap-3 mb-4">
          <Lightbulb className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              AI Suggestions
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              No new suggestions at this time. Keep up the good work!
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
      <div className="flex items-center gap-2 mb-6">
        <Lightbulb className="w-5 h-5 text-yellow-500" />
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">AI Suggestions</h2>
      </div>

      <div className="space-y-3">
        {recommendations.map((rec) => (
          <div
            key={rec.id}
            className="flex items-start justify-between p-3 bg-yellow-50 dark:bg-yellow-900/10 rounded-lg border border-yellow-200 dark:border-yellow-800"
          >
            <div className="flex-1">
              <p className="font-medium text-slate-900 dark:text-white">{rec.title}</p>
              {rec.description && (
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {rec.description}
                </p>
              )}
              {rec.actionItem && (
                <p className="text-xs text-slate-500 dark:text-slate-500 mt-2 italic">
                  {rec.actionItem}
                </p>
              )}
            </div>
            <ArrowRight className="w-4 h-4 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-1" />
          </div>
        ))}
      </div>

      <Link href="/tutor">
        <Button className="w-full mt-4" variant="secondary">
          Ask AI Tutor
        </Button>
      </Link>
    </div>
  );
}
