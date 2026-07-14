import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api-response';
import { quizCreateSchema } from '@/lib/schemas';

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const { searchParams } = new URL(req.url);
    const topicId = searchParams.get('topicId');
    const subjectId = searchParams.get('subjectId');

    let where: any = {};

    if (topicId) {
      // Verify user owns the topic
      const topic = await prisma.topic.findUnique({
        where: { id: topicId },
      });

      if (!topic || topic.userId !== user.id) {
        return errorResponse('Topic not found or unauthorized', 404);
      }

      where.topicId = topicId;
    } else if (subjectId) {
      // Verify user owns the subject
      const subject = await prisma.subject.findUnique({
        where: { id: subjectId },
      });

      if (!subject || subject.userId !== user.id) {
        return errorResponse('Subject not found or unauthorized', 404);
      }

      where.topic = {
        subjectId,
      };
    } else {
      // Get all quizzes for user (through topics)
      where.topic = {
        subject: {
          userId: user.id,
        },
      };
    }

    const quizzes = await prisma.quiz.findMany({
      where,
      include: {
        topic: {
          select: {
            id: true,
            title: true,
          },
        },
        questions: {
          select: {
            id: true,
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

    return successResponse(quizzes);
  } catch (error) {
    console.error('Quiz GET error:', error);
    return errorResponse('Failed to fetch quizzes', 500);
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const body = await req.json();
    const validatedData = quizCreateSchema.parse(body);

    // If topicId provided, verify ownership
    if (validatedData.topicId) {
      const topic = await prisma.topic.findUnique({
        where: { id: validatedData.topicId },
      });

      if (!topic || topic.userId !== user.id) {
        return errorResponse('Topic not found or unauthorized', 404);
      }
    }

    const quizData: any = {
      userId: user.id,
      title: validatedData.title,
      description: validatedData.description,
      difficulty: validatedData.difficulty,
      totalQuestions: validatedData.totalQuestions,
      timeLimit: validatedData.timeLimit,
    };

    if (validatedData.topicId) {
      quizData.topicId = validatedData.topicId;
      // Get subjectId from topic
      const topic = await prisma.topic.findUnique({
        where: { id: validatedData.topicId },
      });
      if (topic) {
        quizData.subjectId = topic.subjectId;
      }
    }

    const quiz = await prisma.quiz.create({
      data: quizData,
      include: {
        topic: true,
      },
    });

    return successResponse(quiz, 'Quiz created successfully', 201);
  } catch (error) {
    console.error('Quiz POST error:', error);
    if (error instanceof Error && error.message.includes('Validation')) {
      return errorResponse('Invalid quiz data', 400);
    }
    return errorResponse('Failed to create quiz', 500);
  }
}
