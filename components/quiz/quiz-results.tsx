'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, Clock, TrendingUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Answer {
  id: string;
  questionId: string;
  userAnswer: string | null;
  isCorrect: boolean;
  timeSpent: number;
  question: {
    id: string;
    questionText: string;
    questionType: string;
    options: string[];
    correctAnswer: string;
    explanation?: string | null;
    difficulty: string;
    points: number;
  };
}

interface QuizAttempt {
  id: string;
  quiz: {
    id: string;
    title: string;
    questions: any[];
  };
  score: number;
  totalPoints: number;
  scorePercentage: number;
  startedAt: Date;
  completedAt: Date | null;
  timeSpent: number;
  answers: Answer[];
}

interface QuizResultsProps {
  attempt: QuizAttempt;
}

export function QuizResults({ attempt }: QuizResultsProps) {
  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return 'text-green-600 dark:text-green-400';
    if (percentage >= 60) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBgColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-100 dark:bg-green-900/30';
    if (percentage >= 60) return 'bg-yellow-100 dark:bg-yellow-900/30';
    return 'bg-red-100 dark:bg-red-900/30';
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const correctAnswers = attempt.answers.filter(a => a.isCorrect).length;
  const incorrectAnswers = attempt.answers.length - correctAnswers;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Quiz Results
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          Completed {attempt.completedAt ? formatDistanceToNow(new Date(attempt.completedAt), { addSuffix: true }) : 'just now'}
        </p>
      </div>

      {/* Score Card */}
      <Card className={`border-2 ${getScoreBgColor(attempt.scorePercentage)}`}>
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <div className={`text-6xl font-bold ${getScoreColor(attempt.scorePercentage)}`}>
              {attempt.scorePercentage}%
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-semibold text-slate-900 dark:text-white">
                {attempt.score} / {attempt.totalPoints} points
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                {correctAnswers} correct, {incorrectAnswers} incorrect
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-600 dark:text-slate-400">
              Correct Answers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">
              {correctAnswers}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-600 dark:text-slate-400">
              Incorrect Answers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600 dark:text-red-400">
              {incorrectAnswers}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-slate-600 dark:text-slate-400">
              Time Spent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {formatTime(attempt.timeSpent)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Answer Review */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Review Answers
        </h2>

        {attempt.answers.map((answer, idx) => (
          <Card key={answer.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                      Question {idx + 1}
                    </span>
                    {answer.isCorrect ? (
                      <Badge className="bg-green-100 text-green-900 dark:bg-green-900/30 dark:text-green-400">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Correct
                      </Badge>
                    ) : (
                      <Badge className="bg-red-100 text-red-900 dark:bg-red-900/30 dark:text-red-400">
                        <XCircle className="w-3 h-3 mr-1" />
                        Incorrect
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg">
                    {answer.question.questionText}
                  </CardTitle>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-slate-900 dark:text-white">
                    {answer.isCorrect ? answer.question.points : 0} / {answer.question.points}
                  </div>
                  <p className="text-xs text-slate-500">
                    <Clock className="w-3 h-3 inline mr-1" />
                    {formatTime(answer.timeSpent)}
                  </p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* User's Answer */}
              <div>
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">
                  Your Answer:
                </p>
                <div
                  className={`p-3 rounded-lg ${
                    answer.isCorrect
                      ? 'bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800'
                      : 'bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800'
                  }`}
                >
                  <p className="text-slate-900 dark:text-white">
                    {answer.userAnswer || '(No answer provided)'}
                  </p>
                </div>
              </div>

              {/* Correct Answer */}
              {!answer.isCorrect && (
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">
                    Correct Answer:
                  </p>
                  <div className="p-3 rounded-lg bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800">
                    <p className="text-slate-900 dark:text-white">
                      {answer.question.correctAnswer}
                    </p>
                  </div>
                </div>
              )}

              {/* Explanation */}
              {answer.question.explanation && (
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">
                    Explanation:
                  </p>
                  <p className="text-slate-700 dark:text-slate-300">
                    {answer.question.explanation}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <Link href="/quiz" className="flex-1">
          <Button variant="outline" className="w-full">
            Back to Quizzes
          </Button>
        </Link>
        <Link href={`/quiz/${attempt.quiz.id}`} className="flex-1">
          <Button className="w-full">
            <TrendingUp className="w-4 h-4 mr-2" />
            Retake Quiz
          </Button>
        </Link>
      </div>
    </div>
  );
}
