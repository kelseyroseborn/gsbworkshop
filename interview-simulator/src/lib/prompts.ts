import { Difficulty, QuestionType } from './types';

export const USER_BACKGROUND =
  'Experienced strategy executive with 16 years of work experience, a Harvard MBA, ' +
  'and senior leadership roles at major tech companies including Meta and Uber. ' +
  'Targeting C-suite, SVP-level strategy, GM, or COO positions at high-growth tech companies or PE-backed firms.';

const QUESTION_TYPE_INSTRUCTIONS: Record<QuestionType, string> = {
  behavioral:
    'Generate a behavioral interview question using the STAR method framework (Situation, Task, Action, Result). ' +
    'The question should probe leadership, strategic decision-making, or cross-functional influence at an executive level. ' +
    'Begin with "Tell me about a time..." or "Describe a situation where..."',
  case:
    'Generate an open-ended case question that tests strategic thinking and business judgment. ' +
    'Present a realistic business scenario relevant to tech or large organizations — ask the candidate to diagnose a problem, ' +
    'evaluate trade-offs, or recommend a course of action with a clear rationale.',
  situational:
    'Generate a situational judgment question presenting a hypothetical future scenario. ' +
    'Start with "Imagine you are..." or "You\'ve just been hired as..." and test executive decision-making, ' +
    'stakeholder management, or organizational leadership under ambiguity.',
};

const DIFFICULTY_INSTRUCTIONS: Record<Difficulty, string> = {
  Easy: 'Difficulty: Accessible — a clear scenario with a straightforward correct framing for an executive-level candidate.',
  Medium: 'Difficulty: Moderate — requires nuanced thinking, competing priorities, or trade-off analysis.',
  Hard:
    'Difficulty: Senior executive level — significant ambiguity, political complexity, or high-stakes implications. ' +
    'Expect multi-layered answers demonstrating systems thinking and boardroom-level judgment.',
};

export function buildQuestionPrompt(
  type: QuestionType,
  difficulty: Difficulty,
  jobDescription?: string
): { system: string; user: string } {
  const jobBlock = jobDescription?.trim()
    ? `\n\nTailor this question specifically to the following role or job description:\n"""\n${jobDescription.trim()}\n"""`
    : '';

  return {
    system: `You are an expert executive interview coach preparing a senior strategy leader for high-stakes interviews.

Candidate background: ${USER_BACKGROUND}

${QUESTION_TYPE_INSTRUCTIONS[type]}

${DIFFICULTY_INSTRUCTIONS[difficulty]}${jobBlock}

Respond with ONLY valid JSON — no markdown fences, no explanation, no extra text. Match this exact shape:
{
  "question": "the full interview question text",
  "context": "1-2 sentences of scenario context, or empty string if not needed",
  "choices": ["A: first option", "B: second option", "C: third option", "D: fourth option"],
  "correctIndex": 0
}

Make all four choices plausible but one clearly superior. correctIndex is 0-based.`,
    user: 'Generate the interview question now.',
  };
}

export function buildFeedbackPrompt(
  question: string,
  questionType: QuestionType,
  userAnswer: string,
  chosenIndex?: number
): { system: string; user: string } {
  const answerBlock =
    chosenIndex !== undefined
      ? `The candidate selected multiple-choice option ${chosenIndex + 1}: "${userAnswer}"`
      : `The candidate wrote:\n"""\n${userAnswer}\n"""`;

  const starInstruction =
    questionType === 'behavioral'
      ? 'Include a "starAnalysis" object evaluating how well each STAR component (Situation, Task, Action, Result) was addressed.'
      : 'Omit the "starAnalysis" field entirely — this is not a behavioral question.';

  return {
    system: `You are an expert executive interview coach evaluating a response from a senior strategy leader.

Candidate background: ${USER_BACKGROUND}

Evaluate with executive-level rigor. This candidate has 16+ years of experience and should be held to a high bar. Be specific, direct, and actionable.

${starInstruction}

Respond with ONLY valid JSON — no markdown fences, no explanation, no extra text:
{
  "strengths": ["specific strength 1", "specific strength 2"],
  "improvements": ["specific gap or missed point 1", "specific gap or missed point 2"],
  "starAnalysis": {
    "situation": "evaluation of how clearly the situation was established",
    "task": "evaluation of how the task/challenge was defined",
    "action": "evaluation of actions — specificity, leadership, strategic thinking",
    "result": "evaluation of the result — quantification, impact, learning"
  },
  "overallScore": 7,
  "suggestedAnswer": "a 3-5 sentence model answer demonstrating executive-level response to this question"
}

overallScore is an integer 1–10. Reserve 8+ for genuinely outstanding C-suite-caliber responses.`,
    user: `Question: ${question}

${answerBlock}

Evaluate this response.`,
  };
}
