import { auth } from '@clerk/nextjs/server';
import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api-response';
import { z } from 'zod';

const quizAttemptSubmitSchema = z.object({
  quizId: z.string().cuid(),
  startedAt: z.string().datetime(),
  answers: z.array(
    z.object({
      questionId: z.string().cuid(),
      userAnswer: z.string().optional(),
      timeSpent: z.number().int().nonnegative(),
    })
  ),
});

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return errorResponse('Unauthorized', 401);
    }

    const user = await getCurrentUser();
    if (!user) {
      return errorResponse('User not found', 404);
    }

    const body = await req.json();
    const validatedData = quizAttemptSubmitSchema.parse(body);

    // Verify quiz exists and user has access
    const quiz = await prisma.quiz.findUnique({
      where: { id: validatedData.quizId },
      include: {
        topic: true,
        questions: true,
      },
    });

    if (!quiz) {
      return errorResponse('Quiz not found', 404);
    }

    if (quiz.topic && quiz.topic.userId !== user.id) {
      return errorResponse('Unauthorized', 403);
    }

    // Calculate score
    let score = 0;
    let totalPoints = 0;
    const questionsMap = new Map(quiz.questions.map(q => [q.id, q]));

    const answers = validatedData.answers.map(answer => {
      const question = questionsMap.get(answer.questionId);
      if (!question) {
        throw new Error(`Question ${answer.questionId} not found`);
      }

      totalPoints += question.points;

      // Check if answer is correct (case-insensitive for text)
      const isCorrect = question.correctAnswer.toLowerCase() === (answer.userAnswer || '').toLowerCase();
      if (isCorrect) {
        score += question.points;
      }

      return {
        questionId: answer.questionId,
        userAnswer: answer.userAnswer || '',
        isCorrect,
        timeSpent: answer.timeSpent,
      };
    });

    // Calculate percentage
    const scorePercentage = totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0;
    const totalTimeSpent = validatedData.answers.reduce((acc, a) => acc + a.timeSpent, 0);

    // Create quiz attempt
    const attempt = await prisma.quizAttempt.create({
      data: {
        userId: user.id,
        quizId: validatedData.quizId,
        score,
        totalPoints,
        scorePercentage,
        startedAt: new Date(validatedData.startedAt),
        completedAt: new Date(),
        timeSpent: totalTimeSpent,
        answers: {
          createMany: {
            data: answers.map(answer => ({
              questionId: answer.questionId,
              userAnswer: answer.userAnswer,
              isCorrect: answer.isCorrect,
              timeSpent: answer.timeSpent,
            })),
          },
        },
      },
      include: {
        answers: true,
      },
    });

    return successResponse(attempt, 201);
  } catch (error) {
    console.error('Quiz attempt POST error:', error);
    if (error instanceof z.ZodError) {
      return errorResponse('Invalid attempt data', 400);
    }
    return errorResponse('Failed to submit quiz attempt', 500);
  }
}

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return errorResponse('Unauthorized', 401);
    }

    const user = await getCurrentUser();
    if (!user) {
      return errorResponse('User not found', 404);
    }

    const { searchParams } = new URL(req.url);
    const quizId = searchParams.get('quizId');

    let where: any = {
      userId: user.id,
    };

    if (quizId) {
      where.quizId = quizId;
    }

    const attempts = await prisma.quizAttempt.findMany({
      where,
      include: {
        quiz: {
          select: {
            id: true,
            title: true,
          },
        },
        answers: true,
      },
      orderBy: { completedAt: 'desc' },
    });

    return successResponse(attempts);
  } catch (error) {
    console.error('Quiz attempts GET error:', error);
    return errorResponse('Failed to fetch quiz attempts', 500);
  }
}
