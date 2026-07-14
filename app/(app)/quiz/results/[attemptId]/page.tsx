import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { QuizResults } from '@/components/quiz/quiz-results';
import { Container } from '@/components/ui/container';

export default async function QuizResultsPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  const user = await getCurrentUser();

  if (!user) {
    return <div>User not found</div>;
  }

  const attempt = await prisma.quizAttempt.findUnique({
    where: { id: attemptId },
    include: {
      quiz: {
        include: {
          questions: true,
        },
      },
      answers: {
        include: {
          question: true,
        },
      },
    },
  });

  if (!attempt) {
    return <div>Attempt not found</div>;
  }

  // Verify ownership
  if (attempt.userId !== user.id) {
    return <div>Unauthorized</div>;
  }

  // Normalize stored JSON fields on questions inside the attempt
  const mappedAttempt = {
    ...attempt,
    quiz: {
      ...attempt.quiz,
      questions: attempt.quiz.questions.map(q => ({
        ...q,
        options: q.options ? JSON.parse(q.options as unknown as string) : [],
      })),
    },
    answers: attempt.answers.map(a => ({
      ...a,
      question: {
        ...a.question,
        options: a.question.options ? JSON.parse(a.question.options as unknown as string) : [],
      },
    })),
  };

  return (
    <Container className="py-8 max-w-4xl">
      <QuizResults attempt={mappedAttempt as any} />
    </Container>
  );
}
