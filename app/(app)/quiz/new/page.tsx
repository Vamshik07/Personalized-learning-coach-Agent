import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { QuizForm } from '@/components/quiz/quiz-form';
import { Container } from '@/components/ui/container';

export default async function NewQuizPage() {
  const user = await getCurrentUser();

  if (!user) {
    return <div>User not found</div>;
  }

  // Fetch topics for selection
  const topics = await prisma.topic.findMany({
    where: {
      subject: {
        userId: user.id,
      },
    },
    select: {
      id: true,
      title: true,
      subjectId: true,
      subject: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { title: 'asc' },
  });

  return (
    <Container className="py-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Create New Quiz
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Build a quiz to test your knowledge
        </p>
      </div>

      <QuizForm topics={topics} />
    </Container>
  );
}
