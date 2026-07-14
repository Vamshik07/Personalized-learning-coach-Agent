'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/useToast';
import { Clock, CheckCircle2, AlertCircle } from 'lucide-react';

interface Question {
  id: string;
  questionType: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation?: string | null;
  difficulty: string;
  points: number;
  order: number;
}

interface Quiz {
  id: string;
  title: string;
  description?: string | null;
  difficulty: string;
  totalQuestions: number;
  timeLimit?: number;
  questions: Question[];
}

interface QuizTakerProps {
  quiz: Quiz;
}

export function QuizTaker({ quiz }: QuizTakerProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(
    quiz.timeLimit ? quiz.timeLimit * 60 : null
  );
  const [questionTimeSpent, setQuestionTimeSpent] = useState<Record<string, number>>({});
  const [startTime] = useState(new Date());

  const currentQuestion = quiz.questions[currentQuestionIndex];

  // Timer effect
  useEffect(() => {
    if (!timeLeft) return;

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === null) return null;
        if (prev <= 0) {
          toast({
            title: 'Time\'s up!',
            description: 'Your quiz time has expired. Submitting your answers.',
          });
          handleSubmit();
          return null;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft]);

  // Track time spent on current question
  useEffect(() => {
    const interval = setInterval(() => {
      setQuestionTimeSpent(prev => ({
        ...prev,
        [currentQuestion.id]: (prev[currentQuestion.id] || 0) + 1,
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [currentQuestion.id]);

  const handleAnswerChange = (answer: any) => {
    setAnswers({
      ...answers,
      [currentQuestion.id]: answer,
    });
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);

    try {
      const submissionData = {
        quizId: quiz.id,
        startedAt: startTime.toISOString(),
        answers: quiz.questions.map(q => ({
          questionId: q.id,
          userAnswer: answers[q.id] || '',
          timeSpent: questionTimeSpent[q.id] || 0,
        })),
      };

      const response = await fetch('/api/quiz-attempts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData),
      });

      if (!response.ok) {
        throw new Error('Failed to submit quiz');
      }

      const result = await response.json();
      const attemptId = result.data.id;

      toast({
        title: 'Success',
        description: 'Quiz submitted successfully',
      });

      router.refresh();
      router.push(`/quiz/results/${attemptId}`);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to submit quiz',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds: number | null) => {
    if (seconds === null) return 'No limit';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          {quiz.title}
        </h1>
        <div className="flex items-center gap-4 flex-wrap">
          <span className="text-slate-600 dark:text-slate-400">
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </span>
          {timeLeft !== null && (
            <div className="flex items-center gap-2 text-lg font-semibold">
              <Clock className="w-5 h-5" />
              <span className={timeLeft < 300 ? 'text-red-500' : 'text-slate-900 dark:text-white'}>
                {formatTime(timeLeft)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
        <div
          className="bg-blue-500 h-2 rounded-full transition-all"
          style={{
            width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%`,
          }}
        />
      </div>

      {/* Question Card */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>{currentQuestion.questionText}</CardTitle>
            </div>
            <div className="text-right">
              <Badge className={getDifficultyColor(currentQuestion.difficulty)}>
                {currentQuestion.difficulty}
              </Badge>
              <p className="text-xs text-slate-500 mt-1">{currentQuestion.points} points</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Question Type */}
          {currentQuestion.questionType === 'MCQ' && (
            <div className="space-y-3">
              {currentQuestion.options.map((option, idx) => (
                <label
                  key={idx}
                  className="flex items-center p-3 border border-slate-300 dark:border-slate-600 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    value={option}
                    checked={answers[currentQuestion.id] === option}
                    onChange={(e) => handleAnswerChange(e.target.value)}
                    className="w-4 h-4"
                  />
                  <span className="ml-3 text-slate-900 dark:text-white">{option}</span>
                </label>
              ))}
            </div>
          )}

          {currentQuestion.questionType === 'TRUE_FALSE' && (
            <div className="space-y-3">
              {['True', 'False'].map(option => (
                <label
                  key={option}
                  className="flex items-center p-3 border border-slate-300 dark:border-slate-600 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    value={option.toLowerCase()}
                    checked={answers[currentQuestion.id] === option.toLowerCase()}
                    onChange={(e) => handleAnswerChange(e.target.value)}
                    className="w-4 h-4"
                  />
                  <span className="ml-3 text-slate-900 dark:text-white">{option}</span>
                </label>
              ))}
            </div>
          )}

          {(currentQuestion.questionType === 'SHORT_ANSWER' ||
            currentQuestion.questionType === 'FILL_IN_THE_BLANKS') && (
            <div>
              <input
                type="text"
                value={answers[currentQuestion.id] || ''}
                onChange={(e) => handleAnswerChange(e.target.value)}
                placeholder="Type your answer..."
                className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation Buttons */}
      <div className="flex gap-4">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          className="flex-1"
        >
          Previous
        </Button>

        {currentQuestionIndex < quiz.questions.length - 1 ? (
          <Button onClick={handleNext} className="flex-1">
            Next
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex-1"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
          </Button>
        )}
      </div>

      {/* Question Navigator */}
      <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
        <p className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
          Question Navigator
        </p>
        <div className="grid grid-cols-6 md:grid-cols-10 gap-2">
          {quiz.questions.map((q, idx) => (
            <button
              key={q.id}
              onClick={() => setCurrentQuestionIndex(idx)}
              className={`aspect-square rounded-lg text-xs font-semibold transition-colors ${
                idx === currentQuestionIndex
                  ? 'bg-blue-500 text-white'
                  : answers[q.id]
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-900 dark:text-green-400'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
