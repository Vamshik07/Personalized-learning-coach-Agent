'use client';

import { Subject } from '@prisma/client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/common/empty-state';
import { BookOpen } from 'lucide-react';

interface SubjectsListProps {
  subjects: (Subject & {
    topics: Array<{ id: string; masteryScore: number }>;
  })[];
}

export function SubjectsList({ subjects }: SubjectsListProps) {
  if (subjects.length === 0) {
    return (
      <EmptyState
        title="No subjects yet"
        description="Create your first subject to start learning"
        action={
          <Link href="/subjects/new">
            <Button>Create Subject</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {subjects.map((subject) => {
        const avgMastery =
          subject.topics.length > 0
            ? Math.round(
                subject.topics.reduce((acc, t) => acc + t.masteryScore, 0) /
                  subject.topics.length
              )
            : 0;

        return (
          <Link
            key={subject.id}
            href={`/subjects/${subject.id}`}
            className="group"
          >
            <div
              className="p-6 rounded-lg border border-slate-200 dark:border-slate-700 hover:shadow-lg dark:hover:shadow-slate-900/50 transition-all cursor-pointer"
              style={{
                borderLeftColor: subject.color,
                borderLeftWidth: '4px',
              }}
            >
              <div
                className="w-12 h-12 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"
                style={{ backgroundColor: subject.color + '20' }}
              >
                <BookOpen className="w-6 h-6" style={{ color: subject.color }} />
              </div>

              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                {subject.name}
              </h3>

              {subject.description && (
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
                  {subject.description}
                </p>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700">
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 dark:text-slate-500">
                    Topics: {subject.topics.length}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-500">
                    Mastery: {avgMastery}%
                  </p>
                </div>

                <div className="w-16 h-16 rounded-full border-4 flex items-center justify-center" style={{ borderColor: subject.color }}>
                  <span className="text-sm font-bold" style={{ color: subject.color }}>
                    {avgMastery}%
                  </span>
                </div>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
