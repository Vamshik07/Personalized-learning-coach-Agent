export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD';

export type QuestionType = 'MCQ' | 'TRUE_FALSE' | 'SHORT_ANSWER' | 'FILL_IN_THE_BLANKS';

export interface Subject {
  id: string;
  name: string;
  description?: string;
  difficulty: DifficultyLevel;
  color: string;
  icon: string;
}

export interface Topic {
  id: string;
  title: string;
  description?: string;
  masteryScore: number;
  confidenceScore: number;
  completionPercentage: number;
}

export interface StudySession {
  id: string;
  duration: number;
  focusScore: number;
  productivityScore: number;
  notes?: string;
  startTime: Date;
  endTime?: Date;
}

export interface Quiz {
  id: string;
  title: string;
  description?: string;
  difficulty: DifficultyLevel;
  totalQuestions: number;
  timeLimit: number;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  difficulty: DifficultyLevel;
  isFavorite: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  message: string;
  createdAt: Date;
}
