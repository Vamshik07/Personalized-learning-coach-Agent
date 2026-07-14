'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/useToast';
import { flashcardCreateSchema } from '@/lib/schemas';

interface Topic {
  id: string;
  title: string;
  subject: {
    name: string;
  };
}

interface FlashcardFormProps {
  topics: Topic[];
}

export function FlashcardForm({ topics }: FlashcardFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    front: '',
    back: '',
    difficulty: 'MEDIUM' as const,
    topicId: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const validatedData = flashcardCreateSchema.parse({
        ...formData,
        topicId: formData.topicId || undefined,
      });

      const response = await fetch('/api/flashcards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(validatedData),
      });

      if (!response.ok) {
        throw new Error('Failed to create flashcard');
      }

      toast({
        title: 'Success',
        description: 'Flashcard created successfully',
      });

      // Reset form
      setFormData({
        front: '',
        back: '',
        difficulty: 'MEDIUM',
        topicId: '',
      });

      router.push('/flashcards');
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create flashcard',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Front (Question) */}
      <div>
        <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
          Front (Question/Prompt) *
        </label>
        <textarea
          value={formData.front}
          onChange={(e) => setFormData({ ...formData, front: e.target.value })}
          placeholder="What is the capital of France?"
          rows={3}
          className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      {/* Back (Answer) */}
      <div>
        <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
          Back (Answer) *
        </label>
        <textarea
          value={formData.back}
          onChange={(e) => setFormData({ ...formData, back: e.target.value })}
          placeholder="Paris"
          rows={3}
          className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
      </div>

      {/* Difficulty */}
      <div>
        <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
          Difficulty
        </label>
        <select
          value={formData.difficulty}
          onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
          className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </select>
      </div>

      {/* Topic Selection */}
      <div>
        <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">
          Topic (Optional)
        </label>
        <select
          value={formData.topicId}
          onChange={(e) => setFormData({ ...formData, topicId: e.target.value })}
          className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Select a topic...</option>
          {topics.map(topic => (
            <option key={topic.id} value={topic.id}>
              {topic.subject.name} / {topic.title}
            </option>
          ))}
        </select>
      </div>

      {/* Buttons */}
      <div className="flex gap-4 pt-4">
        <Button
          type="submit"
          disabled={isLoading}
          className="flex-1"
        >
          {isLoading ? 'Creating...' : 'Create Flashcard'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
