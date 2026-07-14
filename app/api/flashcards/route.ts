import { auth } from '@clerk/nextjs/server';
import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api-response';
import { flashcardCreateSchema } from '@/lib/schemas';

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
    const topicId = searchParams.get('topicId');
    const favoriteOnly = searchParams.get('favorite') === 'true';

    let where: any = {
      userId: user.id,
    };

    if (topicId) {
      // Verify user owns the topic
      const topic = await prisma.topic.findUnique({
        where: { id: topicId },
      });

      if (!topic || topic.userId !== user.id) {
        return errorResponse('Topic not found or unauthorized', 404);
      }

      where.topicId = topicId;
    }

    if (favoriteOnly) {
      where.isFavorite = true;
    }

    const flashcards = await prisma.flashcard.findMany({
      where,
      include: {
        reviews: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate mastery score for each card
    const cardsWithMastery = flashcards.map(card => {
      const lastReview = card.reviews[0];
      const masteryScore = lastReview?.qualityScore || 0;
      return {
        ...card,
        masteryScore,
        lastReviewedAt: lastReview?.createdAt || null,
      };
    });

    return successResponse(cardsWithMastery);
  } catch (error) {
    console.error('Flashcard GET error:', error);
    return errorResponse('Failed to fetch flashcards', 500);
  }
}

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
    const validatedData = flashcardCreateSchema.parse(body);

    // If topicId provided, verify ownership
    if (validatedData.topicId) {
      const topic = await prisma.topic.findUnique({
        where: { id: validatedData.topicId },
      });

      if (!topic || topic.userId !== user.id) {
        return errorResponse('Topic not found or unauthorized', 404);
      }
    }

    const flashcardData: any = {
      userId: user.id,
      front: validatedData.front,
      back: validatedData.back,
      difficulty: validatedData.difficulty,
    };

    if (validatedData.topicId) {
      flashcardData.topicId = validatedData.topicId;
    }

    const flashcard = await prisma.flashcard.create({
      data: flashcardData,
    });

    return successResponse(flashcard, 201);
  } catch (error) {
    console.error('Flashcard POST error:', error);
    if (error instanceof Error && error.message.includes('Validation')) {
      return errorResponse('Invalid flashcard data', 400);
    }
    return errorResponse('Failed to create flashcard', 500);
  }
}
