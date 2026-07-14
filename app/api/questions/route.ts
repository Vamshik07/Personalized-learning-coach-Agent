import { auth } from '@clerk/nextjs/server';
import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api-response';
import { z } from 'zod';

const questionCreateMultiSchema = z.array(
  z.object({
    quizId: z.string().cuid(),
    questionType: z.enum(['MCQ', 'TRUE_FALSE', 'SHORT_ANSWER', 'FILL_IN_THE_BLANKS']),
    questionText: z.string().min(1),
    options: z.array(z.string()).optional(),
    correctAnswer: z.string().min(1),
    explanation: z.string().optional(),
    difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
    points: z.number().int().positive().default(1),
    order: z.number().int().nonnegative(),
  })
);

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
    const questionsData = questionCreateMultiSchema.parse(body);

    if (questionsData.length === 0) {
      return errorResponse('At least one question is required', 400);
    }

    // Get the first question's quiz to verify ownership
    const firstQuestion = questionsData[0];
    const quiz = await prisma.quiz.findUnique({
      where: { id: firstQuestion.quizId },
      include: {
        topic: true,
      },
    });

    if (!quiz) {
      return errorResponse('Quiz not found', 404);
    }

    if (quiz.topic && quiz.topic.userId !== user.id) {
      return errorResponse('Unauthorized', 403);
    }

    // Create all questions at once
    const questions = await prisma.question.createMany({
      data: questionsData.map(q => ({
        quizId: q.quizId,
        questionType: q.questionType,
        questionText: q.questionText,
        options: q.options ? JSON.stringify(q.options) : null,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        difficulty: q.difficulty,
        points: q.points,
        order: q.order,
      })),
    });

    return successResponse(questions, 201);
  } catch (error) {
    console.error('Question POST error:', error);
    if (error instanceof z.ZodError) {
      return errorResponse('Invalid question data', 400);
    }
    return errorResponse('Failed to create questions', 500);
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

    if (!quizId) {
      return errorResponse('quizId is required', 400);
    }

    // Verify quiz ownership
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        topic: true,
      },
    });

    if (!quiz) {
      return errorResponse('Quiz not found', 404);
    }

    if (quiz.topic && quiz.topic.userId !== user.id) {
      return errorResponse('Unauthorized', 403);
    }

    const questions = await prisma.question.findMany({
      where: { quizId },
      orderBy: { order: 'asc' },
    });

    return successResponse(questions);
  } catch (error) {
    console.error('Question GET error:', error);
    return errorResponse('Failed to fetch questions', 500);
  }
}
