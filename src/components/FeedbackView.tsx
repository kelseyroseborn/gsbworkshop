'use client';

import { useState } from 'react';
import { FeedbackResult, QuestionType } from '@/lib/types';

interface Props {
  feedback: FeedbackResult;
  questionType: QuestionType;
  onTryAnother: () => void;
  onChangeSettings: () => void;
}

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 8
      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
      : score >= 5
      ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
      : 'bg-red-500/15 border-red-500/30 text-red-300';

  const label = score >= 8 ? 'Outstanding' : score >= 5 ? 'Solid' : 'Needs Work';

  return (
    <div className={`inline-flex items-center gap-3 border rounded-2xl px-5 py-3 ${color}`}>
      <span className="text-3xl font-bold">{score}</span>
      <div className="text-left">
        <div className="text-xs opacity-60 uppercase tracking-wider font-medium">Score</div>
        <div className="font-semibold">{label}</div>
      </div>
      <span className="text-sm opacity-40 ml-1">/ 10</span>
    </div>
  );
}

function Accordion({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-slate-700/60 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-800/50 transition-colors"
      >
        <span className="text-sm font-semibold text-slate-200">{title}</span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          className={`text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        >
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && <div className="px-5 pb-5 bg-slate-800/30">{children}</div>}
    </div>
  );
}

export default function FeedbackView({ feedback, questionType, onTryAnother, onChangeSettings }: Props) {
  return (
    <div className="space-y-6">
      {/* Score */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-white mb-1">Feedback</h2>
          <p className="text-sm text-slate-500">AI evaluation calibrated to executive standards</p>
        </div>
        <ScoreBadge score={feedback.overallScore} />
      </div>

      {/* Strengths */}
      <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-emerald-400 mb-3 uppercase tracking-wider">
          Strengths
        </h3>
        <ul className="space-y-2.5">
          {feedback.strengths.map((s, i) => (
            <li key={i} className="flex gap-3 text-sm text-slate-300 leading-relaxed">
              <span className="text-emerald-400 mt-0.5 shrink-0">✓</span>
              {s}
            </li>
          ))}
        </ul>
      </div>

      {/* Areas for improvement */}
      <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-5">
        <h3 className="text-sm font-semibold text-amber-400 mb-3 uppercase tracking-wider">
          Areas for Improvement
        </h3>
        <ul className="space-y-2.5">
          {feedback.improvements.map((item, i) => (
            <li key={i} className="flex gap-3 text-sm text-slate-300 leading-relaxed">
              <span className="text-amber-400 mt-0.5 shrink-0">△</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* STAR Analysis — behavioral only */}
      {questionType === 'behavioral' && feedback.starAnalysis && (
        <Accordion title="STAR Framework Breakdown">
          <div className="space-y-4 pt-2">
            {(['situation', 'task', 'action', 'result'] as const).map((key) => (
              <div key={key}>
                <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                  {key}
                </span>
                <p className="text-sm text-slate-300 leading-relaxed mt-1">
                  {feedback.starAnalysis![key]}
                </p>
              </div>
            ))}
          </div>
        </Accordion>
      )}

      {/* Suggested answer */}
      <Accordion title="Model Answer">
        <p className="text-sm text-slate-300 leading-relaxed pt-2">{feedback.suggestedAnswer}</p>
      </Accordion>

      {/* CTAs */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={onTryAnother}
          className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl transition-all duration-200 text-sm"
        >
          Try Another Question
        </button>
        <button
          onClick={onChangeSettings}
          className="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-semibold py-3 rounded-xl transition-all duration-200 text-sm"
        >
          Change Settings
        </button>
      </div>
    </div>
  );
}
