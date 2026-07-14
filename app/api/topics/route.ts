import prisma from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api-response';
import { topicCreateSchema } from '@/lib/schemas';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/db';

/**
 * GET /api/topics - List topics for subject
 */
export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const url = new URL(request.url);
    const subjectId = url.searchParams.get('subjectId');

    const where: any = { userId: user.id };
    if (subjectId) {
      where.subjectId = subjectId;
    }

    const topics = await prisma.topic.findMany({
      where,
      include: {
        lessons: {
          select: { id: true, isCompleted: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(topics);
  } catch (error) {
    console.error('Fetch topics error:', error);
    return errorResponse('Internal server error', 500);
  }
}

/**
 * POST /api/topics - Create new topic
 */
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const body = await request.json();
    const validatedData = topicCreateSchema.parse(body);

    // Verify subject belongs to user
    const subject = await prisma.subject.findUnique({
      where: { id: validatedData.subjectId },
    });

    if (!subject || subject.userId !== user.id) {
      return errorResponse('Subject not found or forbidden', 403);
    }

    const topic = await prisma.topic.create({
      data: {
        userId: user.id,
        ...validatedData,
      },
    });

    return successResponse(topic, 'Topic created successfully', 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Validation error', error.errors[0].message, 400);
    }

    console.error('Create topic error:', error);
    return errorResponse('Internal server error', 500);
  }
}
