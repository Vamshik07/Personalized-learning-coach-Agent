import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api-response';
import { lessonUpdateSchema } from '@/lib/schemas';
import { z } from 'zod';

/**
 * GET /api/lessons/[id] - Get single lesson
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    const lesson = await prisma.lesson.findUnique({
      where: { id },
    });

    if (!lesson) {
      return errorResponse('Lesson not found', 404);
    }

    if (lesson.userId !== user.id) {
      return errorResponse('Forbidden', 403);
    }

    return successResponse(lesson);
  } catch (error) {
    console.error('Fetch lesson error:', error);
    return errorResponse('Internal server error', 500);
  }
}

/**
 * PATCH /api/lessons/[id] - Update lesson
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    const lesson = await prisma.lesson.findUnique({
      where: { id },
    });

    if (!lesson) {
      return errorResponse('Lesson not found', 404);
    }

    if (lesson.userId !== user.id) {
      return errorResponse('Forbidden', 403);
    }

    const body = await request.json();
    const validatedData = lessonUpdateSchema.parse(body);

    // Map externalLinks array to string if provided
    const updateData: any = { ...validatedData };
    if (validatedData.externalLinks !== undefined) {
      updateData.externalLinks = validatedData.externalLinks ? JSON.stringify(validatedData.externalLinks) : null;
    }

    const updatedLesson = await prisma.lesson.update({
      where: { id },
      data: updateData,
    });

    return successResponse(updatedLesson, 'Lesson updated successfully');
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Validation error', error.errors[0].message, 400);
    }

    console.error('Update lesson error:', error);
    return errorResponse('Internal server error', 500);
  }
}

/**
 * DELETE /api/lessons/[id] - Delete lesson
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    const lesson = await prisma.lesson.findUnique({
      where: { id },
    });

    if (!lesson) {
      return errorResponse('Lesson not found', 404);
    }

    if (lesson.userId !== user.id) {
      return errorResponse('Forbidden', 403);
    }

    await prisma.lesson.delete({
      where: { id },
    });

    return successResponse(null, 'Lesson deleted successfully');
  } catch (error) {
    console.error('Delete lesson error:', error);
    return errorResponse('Internal server error', 500);
  }
}
