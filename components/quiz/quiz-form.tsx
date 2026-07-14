'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/useToast';
import { Sparkles, Brain } from 'lucide-react';

interface Topic {
  id: string;
  title: string;
  subjectId: string;
  subject: {
    id: string;
    name: string;
  };
}

interface QuizFormProps {
  topics: Topic[];
}

export function QuizForm({ topics }: QuizFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [difficulty, setDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
  const [totalQuestions, setTotalQuestions] = useState(5);

  // Extract unique subjects from topics
  const subjects = Array.from(
    new Map(
      topics.map(t => [t.subject.id, t.subject])
    ).values()
  );

  const selectedSubject = subjects.find(s => s.id === selectedSubjectId);
  const filteredTopics = topics.filter(t => t.subjectId === selectedSubjectId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubjectId || !selectedTopicId) {
      toast({
        title: 'Selection required',
        description: 'Please select both a subject and a topic.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (typeof window !== 'undefined') {
        const savedKey = localStorage.getItem('user_openai_key');
        if (savedKey) {
          headers['x-openai-key'] = savedKey;
        }
      }

      const response = await fetch('/api/quizzes/generate', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          subjectId: selectedSubjectId,
          topicId: selectedTopicId,
          difficulty,
          totalQuestions,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate quiz');
      }

      const data = await response.json();
      const quizId = data.data.id;

      toast({
        title: 'Success!',
        description: 'AI Quiz generated successfully.',
      });

      router.refresh();
      router.push(`/quiz/${quizId}`);
    } catch (error) {
      toast({
        title: 'Generation Failed',
        description: error instanceof Error ? error.message : 'Failed to generate quiz.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-xl p-8 border border-slate-200 dark:border-slate-700 shadow-sm space-y-6">
        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
          <Brain className="w-5 h-5" />
          <h2 className="text-lg font-semibold">Quiz Settings</h2>
        </div>

        {/* Subject Selection */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Select Subject *
          </label>
          <select
            value={selectedSubjectId}
            onChange={e => {
              setSelectedSubjectId(e.target.value);
              setSelectedTopicId('');
            }}
            required
            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">-- Choose Subject --</option>
            {subjects.map(s => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Topic Selection */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Select Topic *
          </label>
          <select
            value={selectedTopicId}
            onChange={e => setSelectedTopicId(e.target.value)}
            disabled={!selectedSubjectId}
            required
            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            <option value="">-- Choose Topic --</option>
            {filteredTopics.map(t => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>

        {/* Difficulty Selection */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Difficulty Level
          </label>
          <select
            value={difficulty}
            onChange={e => setDifficulty(e.target.value as any)}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </select>
        </div>

        {/* Total Questions */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Number of Questions
          </label>
          <select
            value={totalQuestions}
            onChange={e => setTotalQuestions(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={5}>5 Questions</option>
            <option value={10}>10 Questions</option>
            <option value={15}>15 Questions</option>
            <option value={20}>20 Questions</option>
          </select>
        </div>

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full py-6 mt-4 gap-2 text-base font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md shadow-indigo-500/10"
        >
          <Sparkles className="w-5 h-5 fill-current" />
          {isLoading ? 'Generating Quiz using AI...' : 'Generate Quiz with AI'}
        </Button>
      </div>
    </form>
  );
}
