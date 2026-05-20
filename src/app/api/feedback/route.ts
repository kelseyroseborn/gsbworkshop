import { NextRequest, NextResponse } from 'next/server';
import anthropic from '@/lib/anthropic';
import { buildFeedbackPrompt } from '@/lib/prompts';
import { QuestionType } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const { question, questionType, userAnswer, chosenIndex } = (await req.json()) as {
      question: string;
      questionType: QuestionType;
      userAnswer: string;
      chosenIndex?: number;
    };

    const { system, user } = buildFeedbackPrompt(question, questionType, userAnswer, chosenIndex);

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      system,
      messages: [{ role: 'user', content: user }],
    });

    const text = message.content[0].type === 'text' ? message.content[0].text : '';
    const parsed = JSON.parse(text);

    return NextResponse.json(parsed);
  } catch (err) {
    console.error('[feedback]', err);
    return NextResponse.json({ error: 'Failed to generate feedback' }, { status: 500 });
  }
}
