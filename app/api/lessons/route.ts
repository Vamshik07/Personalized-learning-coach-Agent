import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api-response';
import { lessonCreateSchema, lessonUpdateSchema } from '@/lib/schemas';
import { z } from 'zod';

/**
 * GET /api/lessons - List lessons for topic
 */
export async function GET(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return errorResponse('Unauthorized', 401);
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return errorResponse('User not found', 404);
    }

    const url = new URL(request.url);
    const topicId = url.searchParams.get('topicId');

    const where: any = { userId: user.id };
    if (topicId) {
      where.topicId = topicId;
    }

    const lessons = await prisma.lesson.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(lessons);
  } catch (error) {
    console.error('Fetch lessons error:', error);
    return errorResponse('Internal server error', 500);
  }
}

/**
 * POST /api/lessons - Create new lesson
 */
export async function POST(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return errorResponse('Unauthorized', 401);
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      return errorResponse('User not found', 404);
    }

    const body = await request.json();
    const validatedData = lessonCreateSchema.parse(body);

    // Verify topic belongs to user
    const topic = await prisma.topic.findUnique({
      where: { id: validatedData.topicId },
    });

    if (!topic || topic.userId !== user.id) {
      return errorResponse('Topic not found or forbidden', 403);
    }

    const lesson = await prisma.lesson.create({
      data: {
        userId: user.id,
        subjectId: topic.subjectId,
        // Prisma stores externalLinks as a string field; stringify the array
        externalLinks: validatedData.externalLinks ? JSON.stringify(validatedData.externalLinks) : null,
        title: validatedData.title,
        description: validatedData.description,
        content: validatedData.content,
        notes: validatedData.notes,
        pdfUrl: validatedData.pdfUrl,
        topicId: validatedData.topicId,
      },
    });

    return successResponse(lesson, 'Lesson created successfully', 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Validation error', error.errors[0].message, 400);
    }

    console.error('Create lesson error:', error);
    return errorResponse('Internal server error', 500);
  }
}
