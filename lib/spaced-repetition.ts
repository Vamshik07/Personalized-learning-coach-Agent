import { addDays } from 'date-fns';

/**
 * SM-2 Spaced Repetition Algorithm
 * Implementation of SuperMemo 2 algorithm for optimal flashcard scheduling
 */

export interface ReviewResult {
  newInterval: number;
  newEaseFactor: number;
  nextReviewDate: Date;
}

/**
 * Calculate next review date and ease factor using SM-2 algorithm
 * @param qualityScore - Quality of user's response (0-5, where 5 is perfect)
 * @param currentInterval - Current review interval in days
 * @param currentEaseFactor - Current ease factor (default: 2.5)
 * @returns Object with new interval, ease factor, and next review date
 */
export function calculateNextReview(
  qualityScore: number,
  currentInterval: number = 0,
  currentEaseFactor: number = 2.5
): ReviewResult {
  // Validate inputs
  if (qualityScore < 0 || qualityScore > 5) {
    throw new Error('Quality score must be between 0 and 5');
  }

  // Calculate new ease factor
  let newEaseFactor = currentEaseFactor + 0.1 - (5 - qualityScore) * (0.08 + (5 - qualityScore) * 0.02);
  newEaseFactor = Math.max(1.3, newEaseFactor);

  // Calculate new interval
  let newInterval: number;

  if (qualityScore < 3) {
    // User failed or had difficulty - restart interval
    newInterval = 1;
  } else if (currentInterval === 0) {
    // First review
    newInterval = 1;
  } else if (currentInterval === 1) {
    // Second review
    newInterval = 3;
  } else {
    // Subsequent reviews - apply ease factor
    newInterval = Math.round(currentInterval * newEaseFactor);
  }

  const nextReviewDate = addDays(new Date(), newInterval);

  return {
    newInterval,
    newEaseFactor,
    nextReviewDate,
  };
}

/**
 * Get recommended study interval label
 */
export function getIntervalLabel(interval: number): string {
  if (interval <= 1) return 'Tomorrow';
  if (interval <= 3) return 'In 3 days';
  if (interval <= 7) return 'Next week';
  if (interval <= 14) return 'In 2 weeks';
  if (interval <= 30) return 'In a month';
  return `In ${interval} days`;
}

/**
 * Calculate mastery percentage from review history
 */
export function calculateMasteryScore(reviews: any[]): number {
  if (reviews.length === 0) return 0;

  // Weight recent reviews more heavily
  let totalScore = 0;
  let totalWeight = 0;

  reviews.forEach((review, index) => {
    // More recent reviews have higher weight
    const weight = Math.pow(2, reviews.length - index - 1);
    totalScore += review.qualityScore * weight;
    totalWeight += weight * 5; // 5 is max score
  });

  return Math.round((totalScore / totalWeight) * 100);
}

/**
 * Filter cards due for review
 */
export function getCardsDueForReview(
  flashcards: any[],
  includeNeverReviewed: boolean = true
): any[] {
  const now = new Date();

  return flashcards.filter(card => {
    if (!card.nextReviewDate) {
      return includeNeverReviewed;
    }
    return new Date(card.nextReviewDate) <= now;
  });
}

/**
 * Get study statistics
 */
export interface StudyStats {
  totalCards: number;
  cardsDueToday: number;
  masteredCards: number;
  learningCards: number;
  newCards: number;
}

export function getStudyStats(flashcards: any[]): StudyStats {
  const now = new Date();
  const cardsDueToday = getCardsDueForReview(flashcards);

  let masteredCards = 0;
  let learningCards = 0;
  let newCards = 0;

  flashcards.forEach(card => {
    if (!card.reviews || card.reviews.length === 0) {
      newCards++;
    } else {
      const masteryScore = calculateMasteryScore(card.reviews);
      if (masteryScore >= 80) {
        masteredCards++;
      } else {
        learningCards++;
      }
    }
  });

  return {
    totalCards: flashcards.length,
    cardsDueToday: cardsDueToday.length,
    masteredCards,
    learningCards,
    newCards,
  };
}
