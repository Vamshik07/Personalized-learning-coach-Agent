import { successResponse, errorResponse } from '@/lib/api-response';
import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { z } from 'zod';

const studySessionSaveSchema = z.object({
  subjectId: z.string().cuid(),
  topicId: z.string().cuid(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  duration: z.number().int().nonnegative(),
  focusScore: z.number().min(0).max(100),
  productivityScore: z.number().min(0).max(100),
  notes: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const body = await request.json();
    const validatedData = studySessionSaveSchema.parse(body);

    // Verify subject belongs to user
    const subject = await prisma.subject.findFirst({
      where: { id: validatedData.subjectId, userId: user.id },
    });
    if (!subject) {
      return errorResponse('Subject not found or forbidden', 403);
    }

    // Verify topic belongs to subject
    const topic = await prisma.topic.findFirst({
      where: { id: validatedData.topicId, subjectId: validatedData.subjectId },
    });
    if (!topic) {
      return errorResponse('Topic not found', 404);
    }

    const studySession = await prisma.studySession.create({
      data: {
        userId: user.id,
        subjectId: validatedData.subjectId,
        topicId: validatedData.topicId,
        startTime: new Date(validatedData.startTime),
        endTime: new Date(validatedData.endTime),
        duration: validatedData.duration, // store duration in seconds
        focusScore: validatedData.focusScore,
        productivityScore: validatedData.productivityScore,
        notes: validatedData.notes,
      },
    });

    return successResponse(studySession, 'Study session recorded successfully', 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Validation error', error.errors[0].message, 400);
    }
    console.error('Save study session error:', error);
    return errorResponse('Internal server error', 500);
  }
}
