import { successResponse, errorResponse } from '@/lib/api-response';
import { getCurrentUser } from '@/lib/db';
import prisma from '@/lib/prisma';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const chatHistory = await prisma.chatHistory.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'asc' },
    });

    return successResponse(chatHistory);
  } catch (error) {
    console.error('Fetch chat history error:', error);
    return errorResponse('Internal server error', 500);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return errorResponse('Unauthorized', 401);
    }

    const { message, topicId } = await request.json();
    if (!message) {
      return errorResponse('Message is required', 400);
    }

    // Extract custom API key from request headers if provided
    const userApiKey = request.headers.get('x-openai-key');
    const activeApiKey = (userApiKey && userApiKey.startsWith('sk-')) 
      ? userApiKey 
      : (process.env.OPENAI_API_KEY || '');

    // Fetch recent conversation history for context (last 10 messages)
    const recentHistory = await prisma.chatHistory.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    // Reverse so oldest messages come first (chronological order)
    const orderedHistory = recentHistory.reverse();

    // Save user message to database
    const userMessage = await prisma.chatHistory.create({
      data: {
        userId: user.id,
        topicId: topicId || null,
        role: 'user',
        message: message,
      },
    });

    let aiReplyText = '';

    if (activeApiKey && activeApiKey.startsWith('sk-')) {
      try {
        const client = new OpenAI({ apiKey: activeApiKey });
        
        // Build the full messages array with conversation history
        const conversationMessages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
          {
            role: 'system',
            content: `You are an expert AI Personalized Learning Coach and Tutor. 
Your job is to answer ANY question the student asks — whether it is about programming, science, history, math, language, general knowledge, or study strategies.
- Always give clear, direct, informative answers.
- Use examples, analogies, and step-by-step explanations when helpful.
- Be encouraging and supportive.
- Never refuse to answer educational questions.
- If the student asks a follow-up, use the conversation history to give a contextual response.`,
          },
          // Include past messages as conversation context
          ...orderedHistory.map((msg) => ({
            role: msg.role as 'user' | 'assistant',
            content: msg.message,
          })),
          // Add the new user message
          {
            role: 'user' as const,
            content: message,
          },
        ];

        const response = await client.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: conversationMessages,
          max_tokens: 1024,
          temperature: 0.7,
        });
        aiReplyText = response.choices[0]?.message?.content || '';
      } catch (openAiError) {
        console.error('OpenAI API call failed, falling back to Wikipedia/Mock responder:', openAiError);
        aiReplyText = await getFallbackAnswer(message);
      }
    } else {
      aiReplyText = await getFallbackAnswer(message);
    }

    // Save AI reply to database
    const aiMessage = await prisma.chatHistory.create({
      data: {
        userId: user.id,
        topicId: topicId || null,
        role: 'assistant',
        message: aiReplyText,
      },
    });

    return successResponse({
      userMessage,
      aiMessage,
    }, 'Message processed successfully');
  } catch (error) {
    console.error('AI Tutor chat error:', error);
    return errorResponse('Internal server error', 500);
  }
}

async function fetchWikipediaSummary(query: string): Promise<string | null> {
  try {
    let cleaned = query
      .replace(/what is a\b/gi, '')
      .replace(/what is an\b/gi, '')
      .replace(/what is\b/gi, '')
      .replace(/who found\b/gi, '')
      .replace(/who invented\b/gi, '')
      .replace(/tell me about\b/gi, '')
      .replace(/explain\b/gi, '')
      .replace(/definition of\b/gi, '')
      .replace(/describe\b/gi, '')
      .replace(/\?/g, '')
      .trim();

    if (!cleaned) {
      cleaned = query;
    }

    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleaned)}&format=json&origin=*`;
    const searchRes = await fetch(searchUrl);
    if (!searchRes.ok) return null;
    const searchData = await searchRes.json();
    
    const results = searchData.query?.search || [];
    if (results.length === 0) return null;

    const firstResult = results[0];
    
    const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(firstResult.title)}`;
    const summaryRes = await fetch(summaryUrl);
    if (!summaryRes.ok) return null;
    const summaryData = await summaryRes.json();

    if (summaryData.extract) {
      let responseText = `Here is what I found about **${summaryData.title}**:\n\n${summaryData.extract}`;
      if (summaryData.content_urls?.desktop?.page) {
        responseText += `\n\nRead more details on [Wikipedia](${summaryData.content_urls.desktop.page}).`;
      }
      return responseText;
    }
    return null;
  } catch (err) {
    console.error('Wikipedia fallback failed:', err);
    return null;
  }
}

async function getFallbackAnswer(message: string): Promise<string> {
  // Try to search Wikipedia for a dynamic answer
  const wikiResult = await fetchWikipediaSummary(message);
  if (wikiResult) {
    return wikiResult;
  }

  // Fallback to static rules
  return getMockResponse(message);
}

function getMockResponse(message: string): string {
  const msg = message.toLowerCase();
  
  if (msg.includes('hello') || msg.includes('hi ') || msg === 'hi') {
    return "Hello! I am your AI Learning Coach. What subject or concept would you like to explore today? I can help break down complex topics, draft quizzes, or make study suggestions!";
  }
  
  if (msg.includes('array')) {
    if (msg.includes('how to learn') || msg.includes('step by step') || msg.includes('advise')) {
      return "Here is a step-by-step guide to mastering Arrays:\n\n" +
             "1. **Understand contiguous memory**: Learn how arrays store elements next to each other in memory. This is why accessing elements by index `arr[i]` is incredibly fast (O(1) time complexity).\n" +
             "2. **Zero-based indexing**: Always remember that the first element starts at index `0`, and the last element is at `length - 1`.\n" +
             "3. **Basic Operations**: Practice traversing (looping through) an array, inserting/deleting elements (which takes O(n) because other elements need to shift), and searching for an element.\n" +
             "4. **Dynamic vs. Fixed arrays**: Learn the difference between static arrays (fixed size) and dynamic arrays (like ArrayList in Java or lists in Python/JavaScript) that grow automatically.\n\n" +
             "Would you like to practice a simple array coding problem or do a quiz on arrays?";
    }
    return "An **Array** is a fundamental linear data structure that stores a collection of elements of the same data type in contiguous memory locations.\n\n" +
           "**Key properties of arrays:**\n" +
           "- **Constant-Time Access**: You can access any element instantly if you know its index: `O(1)` time complexity.\n" +
           "- **Fixed Size**: Static arrays have a fixed size defined at creation.\n" +
           "- **Linear Search/Shift**: Searching for an unindexed element, or inserting/deleting elements in the middle, takes `O(n)` linear time because elements must be shifted.\n\n" +
           "Is there a particular array operation (like insertion, deletion, or sorting) you would like to explore?";
  }
  
  if (msg.includes('recursion') || msg.includes('recursive')) {
    return "**Recursion** is a programming technique where a function calls itself to solve a problem by breaking it down into smaller sub-problems.\n\n" +
           "Every recursive function must have two main parts:\n" +
           "1. **Base Case**: The condition under which the function stops calling itself. Without this, you get infinite loops and a Stack Overflow error.\n" +
           "2. **Recursive Case**: The part of the function where it calls itself with a modified input that brings it closer to the base case.\n\n" +
           "For example, calculating a factorial: `fact(n) = n * fact(n-1)` with base case `fact(1) = 1`.";
  }

  if (msg.includes('study') || msg.includes('plan') || msg.includes('schedule')) {
    return "A great study plan starts with consistency! I recommend setting a 25-minute Pomodoro timer, studying one topic at a time, and taking a short break. You can start a study session using the 'Start Session' action on your dashboard.";
  }

  if (msg.includes('quiz') || msg.includes('test')) {
    return "Quizzes are a fantastic way to test your active recall! Go to the 'Quiz' tab in the navigation bar to start a custom quiz on any of your subjects.";
  }

  if (msg.includes('answer me') || msg.includes('explain') || msg.includes('tell me')) {
    return "I would be happy to explain in detail! Please specify the topic, concept, or question you would like me to address, and I will break it down step-by-step for you.";
  }

  return `That's an interesting question or topic: "${message}". As your learning coach, I suggest we break this down into smaller steps. First, let's make sure we understand the core terms. What specific part of this concept is most challenging for you right now?`;
}
