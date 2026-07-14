import { z } from 'zod';

// User schemas
export const userRoleSchema = z.enum(['STUDENT', 'ADMIN']);

export const userCreateSchema = z.object({
  clerkId: z.string().min(1),
  email: z.string().email(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  profileImage: z.string().url().optional(),
});

export const userUpdateSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  profileImage: z.string().url().optional(),
  bio: z.string().optional(),
});

// Subject schemas
export const difficultySchema = z.enum(['EASY', 'MEDIUM', 'HARD']);

export const subjectCreateSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  difficulty: difficultySchema.default('MEDIUM'),
  color: z.string().regex(/^#[0-9A-F]{6}$/i).default('#3B82F6'),
  icon: z.string().default('Book'),
});

export const subjectUpdateSchema = subjectCreateSchema.partial();

// Topic schemas
export const topicCreateSchema = z.object({
  subjectId: z.string().cuid(),
  title: z.string().min(1).max(100),
  description: z.string().optional(),
  estimatedDifficulty: difficultySchema.default('MEDIUM'),
});

export const topicUpdateSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
  confidenceScore: z.number().min(0).max(100).optional(),
  masteryScore: z.number().min(0).max(100).optional(),
});

// Lesson schemas
export const lessonCreateSchema = z.object({
  topicId: z.string().cuid(),
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  content: z.string().optional(),
  notes: z.string().optional(),
  pdfUrl: z.string().url().optional(),
  externalLinks: z.array(z.string().url()).default([]),
});

export const lessonUpdateSchema = lessonCreateSchema.partial();

// Quiz schemas
export const questionTypeSchema = z.enum(['MCQ', 'TRUE_FALSE', 'SHORT_ANSWER', 'FILL_IN_THE_BLANKS']);

export const quizCreateSchema = z.object({
  topicId: z.string().cuid().optional(),
  title: z.string().min(1).max(200),
  description: z.string().optional(),
  difficulty: difficultySchema,
  totalQuestions: z.number().int().positive(),
  timeLimit: z.number().int().nonnegative().optional(),
});

export const questionCreateSchema = z.object({
  questionType: questionTypeSchema,
  questionText: z.string().min(1),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string().min(1),
  explanation: z.string().optional(),
  difficulty: difficultySchema,
  points: z.number().int().positive().default(1),
  order: z.number().int().nonnegative(),
});

// Quiz attempt schemas
export const quizAttemptSubmitSchema = z.object({
  quizId: z.string().cuid(),
  startedAt: z.string().datetime(),
  answers: z.array(
    z.object({
      questionId: z.string().cuid(),
      userAnswer: z.string().optional(),
      timeSpent: z.number().int().nonnegative(),
    })
  ),
});

// Flashcard schemas
export const flashcardCreateSchema = z.object({
  front: z.string().min(1).max(500),
  back: z.string().min(1).max(1000),
  difficulty: difficultySchema.default('MEDIUM'),
  topicId: z.string().cuid().optional(),
});

export const flashcardUpdateSchema = flashcardCreateSchema.partial().extend({
  isFavorite: z.boolean().optional(),
});

// Study session schemas
export const studySessionCreateSchema = z.object({
  topicId: z.string().cuid(),
  subjectId: z.string().cuid(),
  lessonId: z.string().cuid().optional(),
  startTime: z.string().datetime(),
  focusScore: z.number().min(0).max(100).optional(),
  productivityScore: z.number().min(0).max(100).optional(),
  notes: z.string().optional(),
});

export const studySessionUpdateSchema = z.object({
  endTime: z.string().datetime(),
  focusScore: z.number().min(0).max(100).optional(),
  productivityScore: z.number().min(0).max(100).optional(),
  notes: z.string().optional(),
});

// AI request schemas
export const aiChatRequestSchema = z.object({
  topicId: z.string().cuid().optional(),
  message: z.string().min(1).max(2000),
});

export const aiQuizRequestSchema = z.object({
  topicId: z.string().cuid().optional(),
  difficulty: difficultySchema,
  numberOfQuestions: z.number().int().min(1).max(20).default(5),
  questionTypes: z.array(questionTypeSchema).default(['MCQ']),
});

export const aiFlashcardRequestSchema = z.object({
  topicId: z.string().cuid(),
  numberOfCards: z.number().int().min(1).max(50).default(10),
});

// Pagination schema
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().min(1).max(100).default(10),
});

// Settings schemas
export const settingsUpdateSchema = z.object({
  theme: z.enum(['light', 'dark']).optional(),
  language: z.string().optional(),
  emailNotifications: z.boolean().optional(),
  pushNotifications: z.boolean().optional(),
  dailyReminder: z.boolean().optional(),
  dailyReminderTime: z.string().optional(),
});
