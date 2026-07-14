import prisma from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api-response';
import { subjectCreateSchema } from '@/lib/schemas';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/db';

/**
 * GET /api/subjects - List all subjects for user
 */
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const subjects = await prisma.subject.findMany({
      where: { userId: user.id },
      include: {
        topics: {
          select: {
            id: true,
            title: true,
            masteryScore: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(subjects);
  } catch (error) {
    console.error('Fetch subjects error:', error);
    return errorResponse('Internal server error', 500);
  }
}

/**
 * POST /api/subjects - Create new subject
 */
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const body = await request.json();
    const validatedData = subjectCreateSchema.parse(body);

    const subject = await prisma.subject.create({
      data: {
        userId: user.id,
        ...validatedData,
      },
    });

    return successResponse(subject, 'Subject created successfully', 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Validation error', error.errors[0].message, 400);
    }

    console.error('Create subject error:', error);
    return errorResponse('Internal server error', 500);
  }
}
