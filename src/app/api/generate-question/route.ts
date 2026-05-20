import { NextRequest, NextResponse } from 'next/server';
import anthropic from '@/lib/anthropic';
import { buildQuestionPrompt } from '@/lib/prompts';
import { Difficulty, QuestionType } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const { type, difficulty, jobDescription } = (await req.json()) as {
      type: QuestionType;
      difficulty: Difficulty;
      jobDescription?: string;
    };

    const { system, user } = buildQuestionPrompt(type, difficulty, jobDescription);

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system,
      messages: [{ role: 'user', content: user }],
    });

    const text = message.content[0].type === 'text' ? message.content[0].text : '';
    const parsed = JSON.parse(text);

    return NextResponse.json({ ...parsed, questionType: type });
  } catch (err) {
    console.error('[generate-question]', err);
    return NextResponse.json({ error: 'Failed to generate question' }, { status: 500 });
  }
}
