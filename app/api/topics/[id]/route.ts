import prisma from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api-response';
import { topicUpdateSchema } from '@/lib/schemas';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/db';

/**
 * GET /api/topics/[id] - Get single topic
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const topic = await prisma.topic.findUnique({
      where: { id },
      include: {
        lessons: true,
      },
    });

    if (!topic) {
      return errorResponse('Topic not found', 404);
    }

    if (topic.userId !== user.id) {
      return errorResponse('Forbidden', 403);
    }

    return successResponse(topic);
  } catch (error) {
    console.error('Fetch topic error:', error);
    return errorResponse('Internal server error', 500);
  }
}

/**
 * PATCH /api/topics/[id] - Update topic
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const topic = await prisma.topic.findUnique({
      where: { id },
    });

    if (!topic) {
      return errorResponse('Topic not found', 404);
    }

    if (topic.userId !== user.id) {
      return errorResponse('Forbidden', 403);
    }

    const body = await request.json();
    const validatedData = topicUpdateSchema.parse(body);

    const updatedTopic = await prisma.topic.update({
      where: { id },
      data: validatedData,
    });

    return successResponse(updatedTopic, 'Topic updated successfully');
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Validation error', error.errors[0].message, 400);
    }

    console.error('Update topic error:', error);
    return errorResponse('Internal server error', 500);
  }
}

/**
 * DELETE /api/topics/[id] - Delete topic
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const topic = await prisma.topic.findUnique({
      where: { id },
    });

    if (!topic) {
      return errorResponse('Topic not found', 404);
    }

    if (topic.userId !== user.id) {
      return errorResponse('Forbidden', 403);
    }

    await prisma.topic.delete({
      where: { id },
    });

    return successResponse(null, 'Topic deleted successfully');
  } catch (error) {
    console.error('Delete topic error:', error);
    return errorResponse('Internal server error', 500);
  }
}
