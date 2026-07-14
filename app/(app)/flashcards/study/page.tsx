import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import { FlashcardStudy } from '@/components/flashcards/flashcard-study';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';

export default async function FlashcardStudyPage() {
  const user = await getCurrentUser();

  if (!user) {
    return <div>User not found</div>;
  }

  // Get cards due for review
  const now = new Date();
  const flashcards = await prisma.flashcard.findMany({
    where: {
      userId: user.id,
      OR: [
        { nextReviewDate: null },
        { nextReviewDate: { lte: now } },
      ],
    },
    include: {
      topic: {
        select: {
          title: true,
        },
      },
    },
    orderBy: { nextReviewDate: 'asc' },
  });

  if (flashcards.length === 0) {
    return (
      <Container className="py-8">
        <div className="flex items-center gap-2 mb-8">
          <Link href="/flashcards">
            <Button variant="ghost" size="sm">
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
          </Link>
        </div>

        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            No cards to study
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            You&apos;re all caught up! Come back later for your next review.
          </p>
          <Link href="/flashcards">
            <Button>View All Flashcards</Button>
          </Link>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-8 max-w-2xl">
      <div className="flex items-center gap-2 mb-8">
        <Link href="/flashcards">
          <Button variant="ghost" size="sm">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
        </Link>
      </div>

      <FlashcardStudy flashcards={flashcards} />
    </Container>
  );
}
