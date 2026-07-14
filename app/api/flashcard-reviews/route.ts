import { auth } from '@clerk/nextjs/server';
import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api-response';
import { z } from 'zod';
import { addDays } from 'date-fns';

// SM-2 Spaced Repetition Algorithm
const calculateNextReview = (
  qualityScore: number,
  currentInterval: number,
  currentEaseFactor: number
) => {
  // Quality score: 0-5 (0=wrong, 5=perfect)
  let newEaseFactor = Math.max(
    1.3,
    currentEaseFactor + 0.1 - (5 - qualityScore) * (0.08 + (5 - qualityScore) * 0.02)
  );

  let newInterval: number;
  if (qualityScore < 3) {
    // Incorrect - restart
    newInterval = 1;
  } else if (currentInterval === 0) {
    newInterval = 1;
  } else if (currentInterval === 1) {
    newInterval = 3;
  } else {
    newInterval = Math.round(currentInterval * newEaseFactor);
  }

  return {
    newInterval,
    newEaseFactor,
    nextReviewDate: addDays(new Date(), newInterval),
  };
};

const flashcardReviewSchema = z.object({
  flashcardId: z.string().cuid(),
  qualityScore: z.number().min(0).max(5), // 0=wrong, 5=perfect
  timeSpent: z.number().int().nonnegative().default(0),
});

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
    const validatedData = flashcardReviewSchema.parse(body);

    // Verify flashcard ownership
    const flashcard = await prisma.flashcard.findUnique({
      where: { id: validatedData.flashcardId },
      include: {
        reviews: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    if (!flashcard || flashcard.userId !== user.id) {
      return errorResponse('Flashcard not found or unauthorized', 404);
    }

    // Get last review data
    const lastReview = flashcard.reviews[0];
    const currentInterval = lastReview?.interval || 0;
    const currentEaseFactor = lastReview?.easeFactor || 2.5;

    // Calculate next review schedule
    const { newInterval, newEaseFactor, nextReviewDate } = calculateNextReview(
      validatedData.qualityScore,
      currentInterval,
      currentEaseFactor
    );

    // Create review record
    const review = await prisma.revision.create({
      data: {
        userId: user.id,
        flashcardId: validatedData.flashcardId,
        qualityScore: validatedData.qualityScore,
        interval: newInterval,
        easeFactor: newEaseFactor,
        timeSpent: validatedData.timeSpent,
        dueDate: new Date(),
        nextReviewDate,
        reviewedAt: new Date(),
      },
    });

    // Update flashcard with new mastery score and next review date
    await prisma.flashcard.update({
      where: { id: validatedData.flashcardId },
      data: {
        nextReviewDate,
      },
    });

    return successResponse(review, 201);
  } catch (error) {
    console.error('Flashcard review POST error:', error);
    if (error instanceof z.ZodError) {
      return errorResponse('Invalid review data', 400);
    }
    return errorResponse('Failed to submit review', 500);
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
    const flashcardId = searchParams.get('flashcardId');
    const daysBack = parseInt(searchParams.get('daysBack') || '7');

    let where: any = {
      flashcard: {
        userId: user.id,
      },
      reviewedAt: {
        gte: addDays(new Date(), -daysBack),
      },
    };

    if (flashcardId) {
      const flashcard = await prisma.flashcard.findUnique({
        where: { id: flashcardId },
      });

      if (!flashcard || flashcard.userId !== user.id) {
        return errorResponse('Flashcard not found or unauthorized', 404);
      }

      where.flashcardId = flashcardId;
    }

    const reviews = await prisma.revision.findMany({
      where,
      include: {
        flashcard: {
          select: {
            id: true,
            front: true,
            back: true,
          },
        },
      },
      orderBy: { reviewedAt: 'desc' },
    });

    return successResponse(reviews);
  } catch (error) {
    console.error('Flashcard reviews GET error:', error);
    return errorResponse('Failed to fetch reviews', 500);
  }
}
