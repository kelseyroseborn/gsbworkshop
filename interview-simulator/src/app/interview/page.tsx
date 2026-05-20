'use client';

import { useState } from 'react';
import Link from 'next/link';
import SetupPanel from '@/components/SetupPanel';
import QuestionCard from '@/components/QuestionCard';
import FeedbackView from '@/components/FeedbackView';
import { FeedbackResult, GeneratedQuestion, SetupConfig } from '@/lib/types';

type Step = 'setup' | 'question' | 'feedback';

const DEFAULT_CONFIG: SetupConfig = {
  type: 'behavioral',
  difficulty: 'Medium',
  jobDescription: '',
};

const STEP_LABELS: Record<Step, string> = {
  setup: 'Configure',
  question: 'Answer',
  feedback: 'Feedback',
};

const STEPS: Step[] = ['setup', 'question', 'feedback'];

export default function InterviewPage() {
  const [step, setStep]               = useState<Step>('setup');
  const [config, setConfig]           = useState<SetupConfig>(DEFAULT_CONFIG);
  const [question, setQuestion]       = useState<GeneratedQuestion | null>(null);
  const [feedback, setFeedback]       = useState<FeedbackResult | null>(null);
  const [loadingQ, setLoadingQ]       = useState(false);
  const [loadingFB, setLoadingFB]     = useState(false);
  const [error, setError]             = useState<string | null>(null);

  async function handleGenerate() {
    setError(null);
    setLoadingQ(true);
    try {
      const res = await fetch('/api/generate-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: config.type,
          difficulty: config.difficulty,
          jobDescription: config.jobDescription || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Unknown error');
      setQuestion(data as GeneratedQuestion);
      setFeedback(null);
      setStep('question');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to generate question. Please try again.');
    } finally {
      setLoadingQ(false);
    }
  }

  async function handleSubmitAnswer(answer: string, chosenIndex?: number) {
    if (!question) return;
    setError(null);
    setLoadingFB(true);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.question,
          questionType: question.questionType,
          userAnswer: answer,
          chosenIndex,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Unknown error');
      setFeedback(data as FeedbackResult);
      setStep('feedback');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to analyze response. Please try again.');
    } finally {
      setLoadingFB(false);
    }
  }

  function handleTryAnother() {
    setStep('setup');
    setQuestion(null);
    setFeedback(null);
    setError(null);
    handleGenerate();
  }

  function handleChangeSettings() {
    setStep('setup');
    setQuestion(null);
    setFeedback(null);
    setError(null);
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="border-b border-slate-800/60 px-6 py-4 shrink-0">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M10 4L6 8l4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-sm">Home</span>
          </Link>

          {/* Step progress */}
          <div className="flex items-center gap-2">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div
                  className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${
                    s === step
                      ? 'text-indigo-400'
                      : STEPS.indexOf(step) > i
                      ? 'text-slate-500'
                      : 'text-slate-600'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-xs border transition-colors ${
                      s === step
                        ? 'border-indigo-500 bg-indigo-500/20 text-indigo-300'
                        : STEPS.indexOf(step) > i
                        ? 'border-slate-600 bg-slate-700 text-slate-400'
                        : 'border-slate-700 text-slate-600'
                    }`}
                  >
                    {STEPS.indexOf(step) > i ? '✓' : i + 1}
                  </div>
                  <span className="hidden sm:block">{STEP_LABELS[s]}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`w-6 h-px ${STEPS.indexOf(step) > i ? 'bg-slate-600' : 'bg-slate-800'}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="flex-1 px-6 py-10">
        <div className="max-w-2xl mx-auto">
          {/* Error banner */}
          {error && (
            <div className="mb-6 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-sm text-red-400 flex items-start gap-2">
              <span className="shrink-0 mt-0.5">⚠</span>
              {error}
            </div>
          )}

          {step === 'setup' && (
            <div>
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-white mb-2">Configure Your Session</h1>
                <p className="text-slate-400 text-sm">
                  Select the type and difficulty, then optionally paste a job description.
                </p>
              </div>
              <SetupPanel
                config={config}
                onChange={setConfig}
                onGenerate={handleGenerate}
                loading={loadingQ}
              />
            </div>
          )}

          {step === 'question' && question && (
            <div>
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-white mb-2">Your Question</h1>
                <p className="text-slate-400 text-sm">
                  Take your time. Write a structured answer or select from multiple choice.
                </p>
              </div>
              <QuestionCard
                question={question}
                onSubmit={handleSubmitAnswer}
                loading={loadingFB}
              />
            </div>
          )}

          {step === 'feedback' && feedback && question && (
            <FeedbackView
              feedback={feedback}
              questionType={question.questionType}
              onTryAnother={handleTryAnother}
              onChangeSettings={handleChangeSettings}
            />
          )}
        </div>
      </main>
    </div>
  );
}
