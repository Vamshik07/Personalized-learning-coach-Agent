'use client';

import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Trash2, Star } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/useToast';
import { formatDistanceToNow } from 'date-fns';

interface Flashcard {
  id: string;
  front: string;
  back: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  isFavorite: boolean;
  topic?: {
    title: string;
    subject: {
      name: string;
    };
  } | null;
  reviews: any[];
  nextReviewDate?: string | Date | null;
  masteryScore?: number;
  lastReviewedAt?: string | Date | null;
}

interface FlashcardListProps {
  flashcards: Flashcard[];
}

export function FlashcardList({ flashcards }: FlashcardListProps) {
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(
    new Set(flashcards.filter(f => f.isFavorite).map(f => f.id))
  );

  if (flashcards.length === 0) {
    return (
      <div className="text-center py-12">
        <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
          No flashcards yet
        </h2>
        <p className="text-slate-600 dark:text-slate-400 mb-4">
          Create your first flashcard to start studying
        </p>
        <Link href="/flashcards/new">
          <Button>Create a Flashcard</Button>
        </Link>
      </div>
    );
  }

  const handleDelete = async (cardId: string) => {
    if (!confirm('Are you sure? This cannot be undone.')) return;

    setIsDeleting(cardId);
    try {
      const response = await fetch(`/api/flashcards/${cardId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete flashcard');
      }

      toast({
        title: 'Success',
        description: 'Flashcard deleted successfully',
      });

      window.location.reload();
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete flashcard',
      });
    } finally {
      setIsDeleting(null);
    }
  };

  const handleToggleFavorite = async (cardId: string) => {
    try {
      const isFavorite = favorites.has(cardId);
      const response = await fetch(`/api/flashcards/${cardId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          isFavorite: !isFavorite,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update flashcard');
      }

      const newFavorites = new Set(favorites);
      if (newFavorites.has(cardId)) {
        newFavorites.delete(cardId);
      } else {
        newFavorites.add(cardId);
      }
      setFavorites(newFavorites);

      toast({
        title: 'Success',
        description: isFavorite ? 'Removed from favorites' : 'Added to favorites',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update flashcard',
      });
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

  const getMasteryColor = (score: number) => {
    if (score >= 4) return 'text-green-600 dark:text-green-400';
    if (score >= 2) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-slate-600 dark:text-slate-400';
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {flashcards.map(card => {
        const masteryScore = card.reviews[0]?.qualityScore || 0;
        const isDueToday = !card.nextReviewDate || new Date(card.nextReviewDate) <= new Date();

        return (
          <Card key={card.id} className="flex flex-col">
            <CardContent className="pt-6 flex-1 flex flex-col">
              {/* Front */}
              <div className="mb-4 flex-1">
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Front</p>
                <p className="text-sm font-medium text-slate-900 dark:text-white line-clamp-3">
                  {card.front}
                </p>
              </div>

              {/* Back */}
              <div className="mb-4 flex-1">
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Back</p>
                <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-3">
                  {card.back}
                </p>
              </div>

              {/* Metadata */}
              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                {/* Topic */}
                {card.topic && (
                  <p className="text-xs text-slate-500 dark:text-slate-500">
                    {card.topic.subject.name} / {card.topic.title}
                  </p>
                )}

                {/* Difficulty & Mastery */}
                <div className="flex items-center gap-2">
                  <Badge className={getDifficultyColor(card.difficulty)}>
                    {card.difficulty}
                  </Badge>
                  {card.reviews.length > 0 && (
                    <span className={`text-sm font-semibold ${getMasteryColor(masteryScore)}`}>
                      {masteryScore}/5
                    </span>
                  )}
                </div>

                {/* Last Reviewed */}
                {card.lastReviewedAt && (
                  <p className="text-xs text-slate-500 dark:text-slate-500">
                    Reviewed {formatDistanceToNow(new Date(card.lastReviewedAt), { addSuffix: true })}
                  </p>
                )}

                {/* Status Badge */}
                {isDueToday && card.reviews.length > 0 && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-xs px-2 py-1 rounded">
                    Due for review
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleFavorite(card.id)}
                    className="flex-1"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        favorites.has(card.id) ? 'fill-yellow-500 text-yellow-500' : ''
                      }`}
                    />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(card.id)}
                    disabled={isDeleting === card.id}
                    className="flex-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
