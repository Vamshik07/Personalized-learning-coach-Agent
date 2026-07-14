import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seed() {
  // Clean existing data (for development only)
  await prisma.notification.deleteMany({});
  await prisma.aIRecommendation.deleteMany({});
  await prisma.chatHistory.deleteMany({});
  await prisma.flashcard.deleteMany({});
  await prisma.learningPlan.deleteMany({});
  await prisma.revision.deleteMany({});
  await prisma.quizAttemptAnswer.deleteMany({});
  await prisma.quizAttempt.deleteMany({});
  await prisma.question.deleteMany({});
  await prisma.quiz.deleteMany({});
  await prisma.studySession.deleteMany({});
  await prisma.progress.deleteMany({});
  await prisma.lesson.deleteMany({});
  await prisma.topic.deleteMany({});
  await prisma.subject.deleteMany({});
  await prisma.settings.deleteMany({});
  await prisma.user.deleteMany({});

  // Create demo user
  const demoUser = await prisma.user.create({
    data: {
      clerkId: 'demo-clerk-id-12345',
      email: 'demo@learningcoach.com',
      firstName: 'Demo',
      lastName: 'Student',
        role: 'STUDENT',
      settings: {
        create: {
          theme: 'light',
          language: 'en',
          emailNotifications: true,
          pushNotifications: true,
        },
      },
    },
  });

  // Create subjects
  const mathSubject = await prisma.subject.create({
    data: {
      userId: demoUser.id,
      name: 'Mathematics',
      description: 'Learn fundamental and advanced mathematical concepts',
        difficulty: 'MEDIUM',
      color: '#3B82F6',
      icon: 'Calculator',
    },
  });

  const scienceSubject = await prisma.subject.create({
    data: {
      userId: demoUser.id,
      name: 'Physics',
      description: 'Explore the principles of physics',
        difficulty: 'HARD',
      color: '#8B5CF6',
      icon: 'Atom',
    },
  });

  const englishSubject = await prisma.subject.create({
    data: {
      userId: demoUser.id,
      name: 'English',
      description: 'Improve language skills and literature knowledge',
        difficulty: 'EASY',
      color: '#EC4899',
      icon: 'BookOpen',
    },
  });

  // Create topics for Mathematics
  const algebraTopic = await prisma.topic.create({
    data: {
      userId: demoUser.id,
      subjectId: mathSubject.id,
      title: 'Algebra Fundamentals',
      description: 'Basic algebraic expressions and equations',
      masteryScore: 75,
      confidenceScore: 80,
      completionPercentage: 100,
      revisionCount: 3,
      lastRevisedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        estimatedDifficulty: 'MEDIUM',
    },
  });

  const calculusTopic = await prisma.topic.create({
    data: {
      userId: demoUser.id,
      subjectId: mathSubject.id,
      title: 'Calculus Basics',
      description: 'Introduction to derivatives and integrals',
      masteryScore: 45,
      confidenceScore: 50,
      completionPercentage: 60,
      revisionCount: 1,
        estimatedDifficulty: 'HARD',
    },
  });

  // Create lessons for Algebra
  await prisma.lesson.create({
    data: {
      userId: demoUser.id,
      subjectId: mathSubject.id,
      topicId: algebraTopic.id,
      title: 'Linear Equations',
      description: 'Understanding and solving linear equations',
      content: 'A linear equation is an equation of the first degree...',
      notes: 'Remember to isolate the variable on one side',
      isCompleted: true,
      completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.lesson.create({
    data: {
      userId: demoUser.id,
      subjectId: mathSubject.id,
      topicId: algebraTopic.id,
      title: 'Quadratic Equations',
      description: 'Solving quadratic equations using various methods',
      content: 'A quadratic equation has the form ax² + bx + c = 0...',
      isCompleted: false,
    },
  });

  // Create progress records
  await prisma.progress.create({
    data: {
      userId: demoUser.id,
      subjectId: mathSubject.id,
      topicId: algebraTopic.id,
      completionPercentage: 100,
      timeSpent: 3600, // 1 hour in seconds
      confidence: 80,
    },
  });

  await prisma.progress.create({
    data: {
      userId: demoUser.id,
      subjectId: mathSubject.id,
      topicId: calculusTopic.id,
      completionPercentage: 60,
      timeSpent: 1800,
      confidence: 50,
    },
  });

  // Create study sessions
  await prisma.studySession.create({
    data: {
      userId: demoUser.id,
      subjectId: mathSubject.id,
      topicId: algebraTopic.id,
      startTime: new Date(Date.now() - 24 * 60 * 60 * 1000),
      endTime: new Date(Date.now() - 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
      duration: 3600,
      focusScore: 85,
      productivityScore: 90,
      notes: 'Good session, understood linear equations better',
    },
  });

  // Create quiz
  const mathQuiz = await prisma.quiz.create({
    data: {
      userId: demoUser.id,
      subjectId: mathSubject.id,
      topicId: algebraTopic.id,
      title: 'Algebra Fundamentals Quiz',
      description: 'Test your understanding of basic algebra',
      difficulty: 'MEDIUM',
      totalQuestions: 5,
      timeLimit: 600,
      isAdaptive: true,
      generatedByAI: true,
    },
  });

  // Create questions
  await prisma.question.create({
    data: {
      quizId: mathQuiz.id,
      questionType: 'MCQ',
      questionText: 'Solve for x: 2x + 5 = 13',
      options: JSON.stringify(['x = 3', 'x = 4', 'x = 5', 'x = 6']),
      correctAnswer: 'x = 4',
      explanation: '2x + 5 = 13 → 2x = 8 → x = 4',
        difficulty: 'EASY',
      points: 1,
      order: 1,
    },
  });

  await prisma.question.create({
    data: {
      quizId: mathQuiz.id,
      questionType: 'TRUE_FALSE',
      questionText: 'Is 3x² - 5x + 2 = 0 a linear equation?',
      options: JSON.stringify(['True', 'False']),
      correctAnswer: 'False',
      explanation: 'No, it is a quadratic equation because of the x² term',
        difficulty: 'MEDIUM',
      points: 1,
      order: 2,
    },
  });

  // Create quiz attempt
  const quizAttempt = await prisma.quizAttempt.create({
    data: {
      userId: demoUser.id,
      quizId: mathQuiz.id,
      startedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 11 * 60 * 60 * 1000),
      score: 8,
      totalScore: 10,
      accuracy: 80,
      duration: 600,
    },
  });

  // Create flashcards
  await prisma.flashcard.create({
    data: {
      userId: demoUser.id,
      front: 'What is the formula for the area of a circle?',
      back: 'A = πr², where r is the radius',
        difficulty: 'EASY',
      isFavorite: true,
      reviewCount: 5,
      correctCount: 4,
      generatedByAI: true,
    },
  });

  await prisma.flashcard.create({
    data: {
      userId: demoUser.id,
      front: 'Solve: x² - 5x + 6 = 0',
      back: 'x = 2 or x = 3 (factors: (x-2)(x-3) = 0)',
        difficulty: 'MEDIUM',
      reviewCount: 3,
      correctCount: 2,
      generatedByAI: true,
    },
  });

  // Create revisions
  await prisma.revision.create({
    data: {
      userId: demoUser.id,
      topicId: algebraTopic.id,
      status: 'COMPLETED',
      dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      completedDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      priority: 1,
      revisionCount: 3,
      heatScore: 85,
      masteryAtSchedule: 75,
    },
  });

  await prisma.revision.create({
    data: {
      userId: demoUser.id,
      topicId: calculusTopic.id,
      status: 'PENDING',
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      priority: 2,
      revisionCount: 1,
      heatScore: 45,
      masteryAtSchedule: 45,
    },
  });

  // Create learning plan
  await prisma.learningPlan.create({
    data: {
      userId: demoUser.id,
      topicId: calculusTopic.id,
      planType: 'WEEKLY',
      status: 'ACTIVE',
      startDate: new Date(),
      suggestedDailyHours: 1.5,
      currentProgress: 60,
      adaptiveAdjustment: 1.1,
    },
  });

  // Create recommendations
  await prisma.aIRecommendation.create({
    data: {
      userId: demoUser.id,
      topicId: calculusTopic.id,
      recommendationType: 'WEAK_TOPIC',
      title: 'Focus on Calculus Basics',
      description: 'Your mastery score in Calculus is lower than other topics. Consider doing more practice.',
      actionItem: 'Complete 3 practice problems in calculus daily',
      priority: 1,
      isActioned: false,
    },
  });

  // Create chat history
  await prisma.chatHistory.create({
    data: {
      userId: demoUser.id,
      role: 'user',
      message: 'Can you explain quadratic equations?',
    },
  });

  await prisma.chatHistory.create({
    data: {
      userId: demoUser.id,
      role: 'assistant',
      message: 'A quadratic equation is a polynomial equation of the second degree. It has the form ax² + bx + c = 0, where a, b, and c are constants and a ≠ 0...',
    },
  });

  // Create notifications
  await prisma.notification.create({
    data: {
      userId: demoUser.id,
      type: 'ACHIEVEMENT',
      title: 'Great Job!',
      message: 'You completed all lessons in Algebra Fundamentals!',
      isRead: true,
      readAt: new Date(),
    },
  });

  await prisma.notification.create({
    data: {
      userId: demoUser.id,
      type: 'REMINDER',
      title: 'Time to Review',
      message: 'Your Calculus Basics topic is due for revision',
      isRead: false,
    },
  });

  console.log('✅ Database seeded successfully!');
  console.log(`📚 Created demo user: ${demoUser.email}`);
  console.log(`📖 Created ${3} subjects with topics and lessons`);
}

seed()
  .catch((error) => {
    console.error('❌ Seed error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
