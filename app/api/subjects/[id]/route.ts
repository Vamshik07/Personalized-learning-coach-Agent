import prisma from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api-response';
import { subjectUpdateSchema } from '@/lib/schemas';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/db';

/**
 * GET /api/subjects/[id] - Get single subject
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

    const subject = await prisma.subject.findUnique({
      where: { id },
      include: {
        topics: {
          include: {
            lessons: {
              select: { id: true, title: true, isCompleted: true },
            },
          },
        },
      },
    });

    if (!subject) {
      return errorResponse('Subject not found', 404);
    }

    if (subject.userId !== user.id) {
      return errorResponse('Forbidden', 403);
    }

    return successResponse(subject);
  } catch (error) {
    console.error('Fetch subject error:', error);
    return errorResponse('Internal server error', 500);
  }
}

/**
 * PATCH /api/subjects/[id] - Update subject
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

    const subject = await prisma.subject.findUnique({
      where: { id },
    });

    if (!subject) {
      return errorResponse('Subject not found', 404);
    }

    if (subject.userId !== user.id) {
      return errorResponse('Forbidden', 403);
    }

    const body = await request.json();
    const validatedData = subjectUpdateSchema.parse(body);

    const updatedSubject = await prisma.subject.update({
      where: { id },
      data: validatedData,
    });

    return successResponse(updatedSubject, 'Subject updated successfully');
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Validation error', error.errors[0].message, 400);
    }

    console.error('Update subject error:', error);
    return errorResponse('Internal server error', 500);
  }
}

/**
 * DELETE /api/subjects/[id] - Delete subject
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

    const subject = await prisma.subject.findUnique({
      where: { id },
    });

    if (!subject) {
      return errorResponse('Subject not found', 404);
    }

    if (subject.userId !== user.id) {
      return errorResponse('Forbidden', 403);
    }

    await prisma.subject.delete({
      where: { id },
    });

    return successResponse(null, 'Subject deleted successfully');
  } catch (error) {
    console.error('Delete subject error:', error);
    return errorResponse('Internal server error', 500);
  }
}
