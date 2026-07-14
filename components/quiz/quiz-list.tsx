'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, HelpCircle, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/useToast';

interface Quiz {
  id: string;
  title: string;
  description?: string | null;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  totalQuestions: number;
  timeLimit?: number | null;
  createdAt: Date;
  topic?: {
    id: string;
    title: string;
  } | null;
  _count?: {
    attempts: number;
  };
}

interface QuizListProps {
  quizzes: Quiz[];
}

export function QuizList({ quizzes }: QuizListProps) {
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  if (quizzes.length === 0) {
    return (
      <div className="text-center py-12">
        <HelpCircle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
          No quizzes yet
        </h2>
        <p className="text-slate-600 dark:text-slate-400 mb-4">
          Create your first quiz to test your knowledge
        </p>
        <Link href="/quiz/new">
          <Button>Create a Quiz</Button>
        </Link>
      </div>
    );
  }

  const handleDelete = async (quizId: string) => {
    if (!confirm('Are you sure? This cannot be undone.')) return;

    setIsDeleting(quizId);
    try {
      const response = await fetch(`/api/quizzes/${quizId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete quiz');
      }

      toast({
        title: 'Success',
        description: 'Quiz deleted successfully',
      });

      // Reload page
      window.location.reload();
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete quiz',
      });
    } finally {
      setIsDeleting(null);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY':
        return 'bg-green-100 text-green-900 dark:bg-green-900/30 dark:text-green-400';
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-900 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'HARD':
        return 'bg-red-100 text-red-900 dark:bg-red-900/30 dark:text-red-400';
      default:
        return '';
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {quizzes.map(quiz => (
        <Card key={quiz.id} className="flex flex-col">
          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <Link href={`/quiz/${quiz.id}`}>
                  <CardTitle className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer">
                    {quiz.title}
                  </CardTitle>
                </Link>
                {quiz.topic && (
                  <CardDescription className="mt-1">
                    {quiz.topic.title}
                  </CardDescription>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex-1">
            <div className="space-y-3">
              {/* Description */}
              {quiz.description && (
                <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                  {quiz.description}
                </p>
              )}

              {/* Meta Info */}
              <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <HelpCircle className="w-4 h-4" />
                  {quiz.totalQuestions} questions
                </span>
                {quiz.timeLimit ? (
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {quiz.timeLimit} min
                  </span>
                ) : null}
              </div>

              {/* Difficulty */}
              <div>
                <Badge className={getDifficultyColor(quiz.difficulty)}>
                  {quiz.difficulty}
                </Badge>
              </div>

              {/* Attempts */}
              {quiz._count && quiz._count.attempts > 0 && (
                <p className="text-xs text-slate-500 dark:text-slate-500">
                  {quiz._count.attempts} attempt{quiz._count.attempts !== 1 ? 's' : ''}
                </p>
              )}

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Link href={`/quiz/${quiz.id}`} className="flex-1">
                  <Button variant="default" className="w-full">
                    Take Quiz
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(quiz.id)}
                  disabled={isDeleting === quiz.id}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
