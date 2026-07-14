'use client';

import { Subject, Topic, Lesson } from '@prisma/client';
import { useState } from 'react';
import { ArrowLeft, Plus, Edit2, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface SubjectDetailProps {
  subject: Subject & {
    topics: (Topic & { lessons: Lesson[] })[];
  };
}

export function SubjectDetail({ subject }: SubjectDetailProps) {
  const [topics, setTopics] = useState(subject.topics);

  const totalLessons = topics.reduce((acc, t) => acc + t.lessons.length, 0);
  const completedLessons = topics.reduce(
    (acc, t) => acc + t.lessons.filter((l) => l.isCompleted).length,
    0
  );

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/subjects">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            {subject.name}
          </h1>
          {subject.description && (
            <p className="text-slate-600 dark:text-slate-400 mt-1">
              {subject.description}
            </p>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <p className="text-sm text-slate-600 dark:text-slate-400">Topics</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {topics.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <p className="text-sm text-slate-600 dark:text-slate-400">Lessons</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {completedLessons}/{totalLessons}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <p className="text-sm text-slate-600 dark:text-slate-400">Difficulty</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {subject.difficulty}
          </p>
        </div>
      </div>

      {/* Topics */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            Topics
          </h2>
          <Link href={`/subjects/${subject.id}/topics/new`}>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              New Topic
            </Button>
          </Link>
        </div>

        {topics.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-slate-600 dark:text-slate-400">
              No topics yet. Create one to get started.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {topics.map((topic) => (
              <div key={topic.id} className="p-6 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900 dark:text-white">
                      {topic.title}
                    </h3>
                    {topic.description && (
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        {topic.description}
                      </p>
                    )}
                    <div className="flex gap-4 mt-3">
                      <p className="text-xs text-slate-500">
                        Mastery: <span className="font-semibold">{Math.round(topic.masteryScore)}%</span>
                      </p>
                      <p className="text-xs text-slate-500">
                        Lessons: <span className="font-semibold">{topic.lessons.length}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/topics/${topic.id}/edit`}>
                      <Button variant="ghost" size="sm">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Button variant="ghost" size="sm">
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
