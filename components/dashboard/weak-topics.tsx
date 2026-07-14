'use client';

import { Topic } from '@prisma/client';
import { AlertCircle, TrendingDown } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface WeakTopicsProps {
  topics: Topic[];
}

export function WeakTopics({ topics }: WeakTopicsProps) {
  if (topics.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
        <div className="flex items-start gap-3 mb-4">
          <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              No Weak Topics
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              You&apos;re doing great! All your topics are progressing well.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
      <div className="flex items-center gap-2 mb-6">
        <TrendingDown className="w-5 h-5 text-red-500" />
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Weak Topics</h2>
      </div>

      <div className="space-y-3">
        {topics.map((topic) => (
          <div
            key={topic.id}
            className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-200 dark:border-red-800"
          >
            <div className="flex-1">
              <p className="font-medium text-slate-900 dark:text-white">{topic.title}</p>
              <div className="flex gap-4 mt-1">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Mastery: <span className="font-semibold">{Math.round(topic.masteryScore)}%</span>
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Confidence: <span className="font-semibold">{Math.round(topic.confidenceScore)}%</span>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Link href="/revision">
        <Button className="w-full mt-4" variant="secondary">
          Start Revision
        </Button>
      </Link>
    </div>
  );
}
