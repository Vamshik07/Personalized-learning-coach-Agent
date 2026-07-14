import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { QuizTaker } from '@/components/quiz/quiz-taker';
import { Container } from '@/components/ui/container';

export default async function QuizPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();

  if (!user) {
    return <div>User not found</div>;
  }

  const quiz = await prisma.quiz.findUnique({
    where: { id },
    include: {
      topic: {
        include: {
          subject: true,
        },
      },
      questions: {
        orderBy: { order: 'asc' },
      },
    },
  });

  if (!quiz) {
    return <div>Quiz not found</div>;
  }

  // Verify ownership
  if (quiz.topic && quiz.topic.userId !== user.id) {
    return <div>Unauthorized</div>;
  }

  // Normalize question options (stored as JSON string in the DB)
  const mappedQuiz = {
    ...quiz,
    questions: quiz.questions.map(q => ({
      ...q,
      options: q.options ? JSON.parse(q.options as unknown as string) : [],
    })),
  };

  return (
    <Container className="py-8 max-w-4xl">
      <QuizTaker quiz={mappedQuiz as any} />
    </Container>
  );
}
