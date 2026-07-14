'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/useToast';
import { RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';

interface Flashcard {
  id: string;
  front: string;
  back: string;
  difficulty: string;
  topic?: {
    title: string;
  } | null;
}

interface FlashcardStudyProps {
  flashcards: Flashcard[];
}

export function FlashcardStudy({ flashcards }: FlashcardStudyProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [studyProgress, setStudyProgress] = useState<Record<string, boolean>>({});
  const [startTime] = useState(Date.now());

  const currentCard = flashcards[currentIndex];
  const reviewedCards = Object.values(studyProgress).filter(Boolean).length;
  const progressPercent = (reviewedCards / flashcards.length) * 100;

  const handleReview = async (quality: number) => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const timeSpent = Math.floor((Date.now() - startTime) / 1000);

      const response = await fetch('/api/flashcard-reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          flashcardId: currentCard.id,
          qualityScore: quality,
          timeSpent,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit review');
      }

      setStudyProgress(prev => ({
        ...prev,
        [currentCard.id]: true,
      }));

      // Move to next card or complete
      if (currentIndex < flashcards.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setIsFlipped(false);
      } else {
        toast({
          title: 'Great job!',
          description: 'You\'ve completed your study session.',
        });
        setTimeout(() => {
          router.push('/flashcards');
        }, 1500);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to submit review',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'EASY':
        return 'bg-green-100 text-green-900 dark:bg-green-900/30 dark:text-green-400';
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-900 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'HARD':
        return 'bg-red-100 text-red-900 dark:bg-red-900/30 dark:text-red-400';
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Progress
          </h2>
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {reviewedCards} / {flashcards.length}
          </span>
        </div>
        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Flashcard */}
      <div onClick={() => setIsFlipped(!isFlipped)}>
        <Card className="cursor-pointer hover:shadow-lg transition-shadow min-h-96">
          <CardHeader className="flex items-start justify-between">
            <div>
              <CardTitle className="text-lg">
                {isFlipped ? 'Answer' : 'Question'}
              </CardTitle>
              {currentCard.topic && (
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {currentCard.topic.title}
                </p>
              )}
            </div>
            <Badge className={getDifficultyColor(currentCard.difficulty)}>
              {currentCard.difficulty}
            </Badge>
          </CardHeader>

          <CardContent className="flex items-center justify-center min-h-64">
            <div className="text-center">
              <p className={`text-2xl font-medium transition-all ${isFlipped ? 'text-blue-600 dark:text-blue-400' : ''}`}>
                {isFlipped ? currentCard.back : currentCard.front}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-4">
                Click to {isFlipped ? 'reveal question' : 'reveal answer'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quality Rating */}
      {isFlipped && (
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 space-y-4">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            How well did you know this?
          </p>
          <div className="grid grid-cols-5 gap-2">
            {[
              { value: 0, label: 'Forgot', color: 'bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-900 dark:text-red-400' },
              { value: 1, label: 'Hard', color: 'bg-orange-100 hover:bg-orange-200 dark:bg-orange-900/30 dark:hover:bg-orange-900/50 text-orange-900 dark:text-orange-400' },
              { value: 2, label: 'Good', color: 'bg-yellow-100 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:hover:bg-yellow-900/50 text-yellow-900 dark:text-yellow-400' },
              { value: 4, label: 'Easy', color: 'bg-green-100 hover:bg-green-200 dark:bg-green-900/30 dark:hover:bg-green-900/50 text-green-900 dark:text-green-400' },
              { value: 5, label: 'Perfect', color: 'bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 text-blue-900 dark:text-blue-400' },
            ].map(option => (
              <Button
                key={option.value}
                onClick={() => handleReview(option.value)}
                disabled={isSubmitting}
                className={`${option.color} flex-1 flex flex-col items-center justify-center h-20 rounded-lg transition-colors border border-current border-opacity-30`}
                variant="ghost"
              >
                <span className="text-2xl font-bold">{option.value}</span>
                <span className="text-xs">{option.label}</span>
              </Button>
            ))}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-500 text-center">
            0 = Forgot | 5 = Perfect
          </p>
        </div>
      )}

      {/* Card Navigator */}
      <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
        <p className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
          Card {currentIndex + 1} of {flashcards.length}
        </p>
        <div className="flex gap-2 flex-wrap">
          {flashcards.map((card, idx) => (
            <button
              key={card.id}
              onClick={() => {
                setCurrentIndex(idx);
                setIsFlipped(false);
              }}
              disabled={!studyProgress[card.id]}
              className={`w-10 h-10 rounded-lg text-xs font-semibold transition-colors ${
                idx === currentIndex
                  ? 'bg-blue-500 text-white'
                  : studyProgress[card.id]
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-900 dark:text-green-400'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white disabled:opacity-50'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Study Statistics */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Cards Reviewed</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {reviewedCards}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Remaining</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {flashcards.length - reviewedCards}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Progress</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">
              {Math.round(progressPercent)}%
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
