import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { FlashcardList } from '@/components/flashcards/flashcard-list';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Plus, BookOpen } from 'lucide-react';

export default async function FlashcardsPage() {
  const user = await getCurrentUser();

  if (!user) {
    return <div>User not found</div>;
  }

  // Fetch all flashcards for user with topics
  const flashcards = await prisma.flashcard.findMany({
    where: {
      userId: user.id,
    },
    include: {
      topic: {
        select: {
          id: true,
          title: true,
          subject: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      reviews: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  // Get cards due for review
  const now = new Date();
  const cardsDueForReview = flashcards.filter(
    card => !card.nextReviewDate || card.nextReviewDate <= now
  );

  // Map DB flashcards to the UI shape (normalize enums)
  const mappedFlashcards = flashcards.map(f => ({
    id: f.id,
    front: f.front,
    back: f.back,
    difficulty: (f.difficulty as 'EASY' | 'MEDIUM' | 'HARD') ?? 'MEDIUM',
    isFavorite: f.isFavorite,
    topic: f.topic ?? null,
    reviews: f.reviews ?? [],
    nextReviewDate: f.nextReviewDate ?? null,
    masteryScore: f.reviews?.[0]?.qualityScore ?? 0,
    lastReviewedAt: f.reviews?.[0]?.reviewedAt ?? null,
  }));

  return (
    <Container className="py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Flashcards
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Study with spaced repetition for better retention
          </p>
        </div>
        <div className="flex gap-2">
          {cardsDueForReview.length > 0 && (
            <Link href="/flashcards/study">
              <Button variant="default" className="gap-2">
                <BookOpen className="w-4 h-4" />
                Study Now ({cardsDueForReview.length})
              </Button>
            </Link>
          )}
          <Link href="/flashcards/new">
            <Button variant="outline" className="gap-2">
              <Plus className="w-4 h-4" />
              New Card
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <p className="text-sm text-slate-600 dark:text-slate-400">Total Cards</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {flashcards.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <p className="text-sm text-slate-600 dark:text-slate-400">Due Today</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {cardsDueForReview.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
          <p className="text-sm text-slate-600 dark:text-slate-400">Mastered</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
            {flashcards.filter(c => (c.reviews[0]?.qualityScore || 0) >= 4).length}
          </p>
        </div>
      </div>

      <FlashcardList flashcards={mappedFlashcards} />
    </Container>
  );
}
