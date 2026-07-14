import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { QuizList } from '@/components/quiz/quiz-list';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Plus } from 'lucide-react';

export default async function QuizzesPage() {
  const user = await getCurrentUser();

  if (!user) {
    return <div>User not found</div>;
  }

  // Fetch all quizzes for user
  const quizzes = await prisma.quiz.findMany({
    where: {
      userId: user.id,
    },
    include: {
      topic: {
        select: {
          id: true,
          title: true,
          subject: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      _count: {
        select: {
          attempts: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const mappedQuizzes = quizzes.map(q => ({
    ...q,
    difficulty: (q.difficulty as 'EASY' | 'MEDIUM' | 'HARD') ?? 'MEDIUM',
  }));

  return (
    <Container className="py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Quizzes
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Test your knowledge across all topics
          </p>
        </div>
        <Link href="/quiz/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Create Quiz
          </Button>
        </Link>
      </div>

      <QuizList quizzes={mappedQuizzes} />
    </Container>
  );
}
