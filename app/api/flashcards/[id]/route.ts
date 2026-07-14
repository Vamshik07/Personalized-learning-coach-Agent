import { auth } from '@clerk/nextjs/server';
import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { successResponse, errorResponse } from '@/lib/api-response';
import { flashcardUpdateSchema } from '@/lib/schemas';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { userId } = await auth();
    if (!userId) {
      return errorResponse('Unauthorized', 401);
    }

    const user = await getCurrentUser();
    if (!user) {
      return errorResponse('User not found', 404);
    }

    const flashcard = await prisma.flashcard.findUnique({
      where: { id },
      include: {
        reviews: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!flashcard || flashcard.userId !== user.id) {
      return errorResponse('Flashcard not found', 404);
    }

    return successResponse(flashcard);
  } catch (error) {
    console.error('Flashcard GET error:', error);
    return errorResponse('Failed to fetch flashcard', 500);
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { userId } = await auth();
    if (!userId) {
      return errorResponse('Unauthorized', 401);
    }

    const user = await getCurrentUser();
    if (!user) {
      return errorResponse('User not found', 404);
    }

    const flashcard = await prisma.flashcard.findUnique({
      where: { id },
    });

    if (!flashcard || flashcard.userId !== user.id) {
      return errorResponse('Flashcard not found', 404);
    }

    const body = await req.json();
    const validatedData = flashcardUpdateSchema.partial().parse(body);

    const updatedCard = await prisma.flashcard.update({
      where: { id },
      data: validatedData,
    });

    return successResponse(updatedCard);
  } catch (error) {
    console.error('Flashcard PATCH error:', error);
    if (error instanceof Error && error.message.includes('Validation')) {
      return errorResponse('Invalid flashcard data', 400);
    }
    return errorResponse('Failed to update flashcard', 500);
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { userId } = await auth();
    if (!userId) {
      return errorResponse('Unauthorized', 401);
    }

    const user = await getCurrentUser();
    if (!user) {
      return errorResponse('User not found', 404);
    }

    const flashcard = await prisma.flashcard.findUnique({
      where: { id },
    });

    if (!flashcard || flashcard.userId !== user.id) {
      return errorResponse('Flashcard not found', 404);
    }

    await prisma.flashcard.delete({
      where: { id },
    });

    return successResponse({ id, deleted: true });
  } catch (error) {
    console.error('Flashcard DELETE error:', error);
    return errorResponse('Failed to delete flashcard', 500);
  }
}
