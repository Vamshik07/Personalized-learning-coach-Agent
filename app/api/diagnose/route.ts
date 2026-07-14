import { NextResponse } from 'next/server';
import OpenAI from 'openai';

export async function GET() {
  const apiKey = process.env.OPENAI_API_KEY || '';
  const keyLength = apiKey.length;
  const startsWithSk = apiKey.startsWith('sk-');
  const preview = apiKey ? `${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 5)}` : 'none';

  let openAiStatus = 'not_tested';
  let openAiError = null;
  let testResponse = null;

  if (apiKey) {
    try {
      const openai = new OpenAI({ apiKey });
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: 'Say OK' }],
        max_tokens: 5,
      });
      openAiStatus = 'success';
      testResponse = response.choices[0]?.message?.content;
    } catch (err: any) {
      openAiStatus = 'failed';
      openAiError = err.message || String(err);
    }
  }

  return NextResponse.json({
    apiKeyConfigured: !!apiKey,
    keyLength,
    startsWithSk,
    preview,
    openAiStatus,
    openAiError,
    testResponse,
    envKeysPresent: Object.keys(process.env).filter(k => k.includes('OPENAI') || k.includes('CLERK')),
  });
}
