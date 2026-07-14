import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api-response';
import { quizCreateSchema } from '@/lib/schemas';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse('Unauthorized', 401);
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
        _count: {
          select: {
            attempts: true,
          },
        },
      },
    });

    if (!quiz) {
      return errorResponse('Quiz not found', 404);
    }

    // Verify ownership
    if (quiz.userId !== user.id) {
      return errorResponse('Unauthorized', 403);
    }

    return successResponse(quiz);
  } catch (error) {
    console.error('Quiz GET error:', error);
    return errorResponse('Failed to fetch quiz', 500);
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const quiz = await prisma.quiz.findUnique({
      where: { id },
    });

    if (!quiz) {
      return errorResponse('Quiz not found', 404);
    }

    if (quiz.userId !== user.id) {
      return errorResponse('Unauthorized', 403);
    }

    const body = await req.json();
    const validatedData = quizCreateSchema.partial().parse(body);

    const updatedQuiz = await prisma.quiz.update({
      where: { id },
      data: validatedData,
      include: {
        topic: true,
      },
    });

    return successResponse(updatedQuiz);
  } catch (error) {
    console.error('Quiz PATCH error:', error);
    if (error instanceof Error && error.message.includes('Validation')) {
      return errorResponse('Invalid quiz data', 400);
    }
    return errorResponse('Failed to update quiz', 500);
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const quiz = await prisma.quiz.findUnique({
      where: { id },
    });

    if (!quiz) {
      return errorResponse('Quiz not found', 404);
    }

    if (quiz.userId !== user.id) {
      return errorResponse('Unauthorized', 403);
    }

    await prisma.quiz.delete({
      where: { id },
    });

    return successResponse({ id, deleted: true });
  } catch (error) {
    console.error('Quiz DELETE error:', error);
    return errorResponse('Failed to delete quiz', 500);
  }
}
