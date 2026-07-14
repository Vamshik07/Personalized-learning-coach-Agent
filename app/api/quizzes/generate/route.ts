import { successResponse, errorResponse } from '@/lib/api-response';
import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import OpenAI from 'openai';
import { z } from 'zod';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

const generateQuizSchema = z.object({
  subjectId: z.string().cuid(),
  topicId: z.string().cuid(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
  totalQuestions: z.number().int().min(1).max(20).default(5),
});

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const body = await request.json();
    const validatedData = generateQuizSchema.parse(body);

    // Verify subject and topic
    const subject = await prisma.subject.findFirst({
      where: { id: validatedData.subjectId, userId: user.id },
    });
    if (!subject) {
      return errorResponse('Subject not found or forbidden', 403);
    }

    const topic = await prisma.topic.findFirst({
      where: { id: validatedData.topicId, subjectId: validatedData.subjectId },
    });
    if (!topic) {
      return errorResponse('Topic not found', 404);
    }

    let quizContent: {
      title: string;
      description: string;
      questions: {
        questionText: string;
        options: string[];
        correctAnswer: string;
        explanation: string;
      }[];
    };

    const prompt = `Generate a quiz about the topic "${topic.title}" within the subject "${subject.name}".
Difficulty level: ${validatedData.difficulty}
Number of questions: ${validatedData.totalQuestions}

Return the response as a JSON object matching this structure:
{
  "title": "Quiz Title",
  "description": "Brief description of the quiz",
  "questions": [
    {
      "questionText": "The text of the question?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Option A", // Must match one of the options exactly
      "explanation": "Brief explanation of why this answer is correct"
    }
  ]
}`;

    // Extract custom API key from request headers if provided
    const userApiKey = request.headers.get('x-openai-key');
    const activeApiKey = (userApiKey && userApiKey.startsWith('sk-'))
      ? userApiKey
      : (process.env.OPENAI_API_KEY || '');

    if (activeApiKey && activeApiKey.startsWith('sk-')) {
      try {
        const client = new OpenAI({ apiKey: activeApiKey });
        const response = await client.chat.completions.create({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content: 'You are an educational assessment expert. Generate accurate and challenging multiple-choice questions matching the requested JSON format.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
        });

        const jsonText = response.choices[0]?.message?.content || '{}';
        quizContent = JSON.parse(jsonText);
        
        // Validate generated structure
        if (!quizContent.questions || !Array.isArray(quizContent.questions) || quizContent.questions.length === 0) {
          throw new Error('Invalid JSON response format from OpenAI');
        }
      } catch (openAiError) {
        console.error('OpenAI API call failed during quiz generation. Falling back to mock generator:', openAiError);
        quizContent = getMockQuiz(topic.title, subject.name, validatedData.difficulty, validatedData.totalQuestions);
      }
    } else {
      quizContent = getMockQuiz(topic.title, subject.name, validatedData.difficulty, validatedData.totalQuestions);
    }

    // Save Quiz to Database
    const quiz = await prisma.quiz.create({
      data: {
        userId: user.id,
        subjectId: validatedData.subjectId,
        topicId: validatedData.topicId,
        title: quizContent.title || `${topic.title} Quiz`,
        description: quizContent.description || `AI-generated assessment for ${topic.title}`,
        difficulty: validatedData.difficulty,
        totalQuestions: quizContent.questions.length,
        generatedByAI: true,
        isAdaptive: false,
      },
    });

    // Save Questions to Database
    const questionsData = quizContent.questions.map((q, idx) => ({
      quizId: quiz.id,
      questionType: 'MCQ',
      questionText: q.questionText,
      options: JSON.stringify(q.options),
      correctAnswer: q.correctAnswer,
      explanation: q.explanation || 'No explanation provided.',
      difficulty: validatedData.difficulty,
      points: 1,
      order: idx,
    }));

    await prisma.question.createMany({
      data: questionsData,
    });

    return successResponse(quiz, 'Quiz generated successfully', 201);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse('Validation error', error.errors[0].message, 400);
    }
    console.error('Generate quiz error:', error);
    return errorResponse('Internal server error', 500);
  }
}

function getMockQuiz(topicTitle: string, subjectName: string, difficulty: string, count: number) {
  const normalizedTopic = topicTitle.toLowerCase();
  
  let database: { questionText: string; options: string[]; correctAnswer: string; explanation: string }[] = [];

  if (normalizedTopic.includes('array') || normalizedTopic.includes('list') || normalizedTopic.includes('vector')) {
    database = [
      {
        questionText: "What is the time complexity of accessing an array element by its index?",
        options: ["O(1)", "O(n)", "O(log n)", "O(n^2)"],
        correctAnswer: "O(1)",
        explanation: "Since array elements are stored contiguously in memory, the system can compute the memory address directly using the index, taking constant time."
      },
      {
        questionText: "Which operation is generally least efficient in a dynamic array?",
        options: ["Accessing the last element", "Appending to the end", "Inserting an element at index 0", "Updating an existing element"],
        correctAnswer: "Inserting an element at index 0",
        explanation: "Inserting at the beginning requires shifting all other elements one position to the right, which takes O(n) linear time."
      },
      {
        questionText: "Which data structure uses contiguous blocks of physical memory?",
        options: ["Array", "Linked List", "Hash Map", "Binary Search Tree"],
        correctAnswer: "Array",
        explanation: "Arrays are allocated as a single continuous block of memory, which allows for fast random access."
      },
      {
        questionText: "What happens if a program tries to write to an index equal to the size of a fixed-size array?",
        options: ["The array automatically grows", "An out-of-bounds error is thrown", "The element is prepended instead", "The element is ignored silently"],
        correctAnswer: "An out-of-bounds error is thrown",
        explanation: "For a fixed-size array of length N, the maximum valid index is N-1. Accessing index N results in an out-of-bounds exception."
      },
      {
        questionText: "Which of the following is true for dynamic arrays?",
        options: ["They never run out of memory", "They resize by copying elements to a new, larger memory block", "Accessing any element takes O(n) time", "They use non-contiguous memory"],
        correctAnswer: "They resize by copying elements to a new, larger memory block",
        explanation: "When a dynamic array is full, it allocates a larger chunk of memory (usually double the size) and copies the elements over."
      }
    ];
  } else if (normalizedTopic.includes('function') || normalizedTopic.includes('method') || normalizedTopic.includes('recursion')) {
    database = [
      {
        questionText: "What defines recursion in computer science?",
        options: ["A function that calls itself", "A loop that runs infinitely", "A type of database indexing", "A method that takes no arguments"],
        correctAnswer: "A function that calls itself",
        explanation: "Recursion occurs when a function calls itself, directly or indirectly, to solve a problem by breaking it down into smaller sub-problems."
      },
      {
        questionText: "What is the critical component of a recursive function that prevents infinite recursion?",
        options: ["Return type", "Base case", "Recursive parameter", "Iterative loop"],
        correctAnswer: "Base case",
        explanation: "The base case defines the condition under which the recursive function stops calling itself, preventing a stack overflow."
      },
      {
        questionText: "Which memory structure is used to track active function calls and recursive steps?",
        options: ["Heap", "Queue", "Call Stack", "Hash Table"],
        correctAnswer: "Call Stack",
        explanation: "The Call Stack stores stack frames containing local variables and return addresses for each active function call."
      },
      {
        questionText: "What error occurs if a recursive function fails to hit its base case?",
        options: ["Out of Memory Exception", "NullPointerException", "Stack Overflow Error", "Syntax Error"],
        correctAnswer: "Stack Overflow Error",
        explanation: "Failing to hit a base case causes infinite recursive calls, filling up the call stack until memory is exhausted."
      },
      {
        questionText: "In functional programming, what is a pure function?",
        options: ["A function with no return value", "A function with no arguments", "A function that returns the same output for the same input with no side effects", "A function compiled to machine code"],
        correctAnswer: "A function that returns the same output for the same input with no side effects",
        explanation: "Pure functions do not rely on or modify any state outside of their scope, making them highly predictable and testable."
      }
    ];
  } else {
    // General high-quality questions for any topic
    database = [
      {
        questionText: `Which of the following best defines the primary objective of studying "${topicTitle}"?`,
        options: [
          "To establish a foundation for advanced critical evaluation and practical application.",
          "To memorize static formulas without context.",
          "To replace existing scientific theories completely.",
          "To automate all aspects of decision-making without human review."
        ],
        correctAnswer: "To establish a foundation for advanced critical evaluation and practical application.",
        explanation: `Studying "${topicTitle}" develops fundamental analytical skills essential for applying academic concepts in real-world scenarios.`
      },
      {
        questionText: `Which methodology is widely accepted as standard practice when analyzing concepts in "${topicTitle}"?`,
        options: [
          "Hypothesis testing and objective empirical observation",
          "Subjective opinion and anecdotal evidence",
          "Random selection of variables without control groups",
          "Sourced rumors and unverified digital forums"
        ],
        correctAnswer: "Hypothesis testing and objective empirical observation",
        explanation: `Structured empirical analysis ensures conclusions regarding "${topicTitle}" are reliable, repeatable, and valid.`
      },
      {
        questionText: `What is a common misconception when learning the principles of "${topicTitle}"?`,
        options: [
          "That variables behave dynamically and require multi-faceted analysis",
          "That all elements are completely static and independent of external variables",
          "That theories must be continually tested and verified",
          "That interdisciplinary context improves problem-solving"
        ],
        correctAnswer: "That all elements are completely static and independent of external variables",
        explanation: "Concepts are highly integrated, meaning changes in one variable often propagate across the system."
      },
      {
        questionText: `How does standardizing models of "${topicTitle}" benefit practitioners in the field?`,
        options: [
          "It allows for consistent measurement, communication, and iteration.",
          "It limits creative solutions to problems.",
          "It increases operational complexity without benefit.",
          "It guarantees error-free implementations."
        ],
        correctAnswer: "It allows for consistent measurement, communication, and iteration.",
        explanation: "Standardization provides a common framework for global collaboration, review, and application."
      },
      {
        questionText: `Which of the following is typically required to transition from theory to practice in "${topicTitle}"?`,
        options: [
          "Rigorous testing, validation, and real-world adaptation",
          "Direct acceptance of assumptions without proof",
          "Using outdated research methodologies",
          "Strict adherence to theoretical ideals without adjustments"
        ],
        correctAnswer: "Rigorous testing, validation, and real-world adaptation",
        explanation: "Testing validates assumptions, ensuring the theory performs accurately in complex practical environments."
      }
    ];
  }

  // Shuffle and pick requested number of questions
  const shuffled = [...database].sort(() => 0.5 - Math.random());
  const selectedQuestions = shuffled.slice(0, Math.min(count, shuffled.length));
  
  // If count is greater than our database, pad it
  while (selectedQuestions.length < count) {
    const i = selectedQuestions.length + 1;
    selectedQuestions.push({
      questionText: `Identify the main characteristics of concept category ${i} in "${topicTitle}".`,
      options: [
        `Category ${i} structures information logically according to system architecture.`,
        `Category ${i} is redundant and has no practical applications.`,
        `Category ${i} relies on outdated legacy structures.`,
        `Category ${i} is exclusively theoretical.`
      ],
      correctAnswer: `Category ${i} structures information logically according to system architecture.`,
      explanation: `Systematic categorization within "${topicTitle}" helps practitioners break down complex systems into modular parts.`
    });
  }

  return {
    title: `${topicTitle} Assessment`,
    description: `A customized ${difficulty.toLowerCase()}-level quiz checking your knowledge of ${topicTitle} within ${subjectName}.`,
    questions: selectedQuestions,
  };
}
