'use client';

import { useState } from 'react';
import { AnswerMode, GeneratedQuestion } from '@/lib/types';
import Spinner from './Spinner';

interface Props {
  question: GeneratedQuestion;
  onSubmit: (answer: string, chosenIndex?: number) => void;
  loading: boolean;
}

const TYPE_LABELS: Record<string, string> = {
  behavioral: 'Behavioral — STAR',
  case: 'Case Question',
  situational: 'Situational',
};

export default function QuestionCard({ question, onSubmit, loading }: Props) {
  const [mode, setMode] = useState<AnswerMode>('text');
  const [textAnswer, setTextAnswer] = useState('');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const canSubmit =
    !loading &&
    (mode === 'text' ? textAnswer.trim().length >= 50 : selectedIndex !== null);

  function handleSubmit() {
    if (mode === 'text') {
      onSubmit(textAnswer.trim());
    } else if (selectedIndex !== null) {
      onSubmit(question.choices[selectedIndex], selectedIndex);
    }
  }

  return (
    <div className="space-y-6">
      {/* Question header */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-medium bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-3 py-1 rounded-full">
          {TYPE_LABELS[question.questionType] ?? question.questionType}
        </span>
      </div>

      {/* Question text */}
      <div className="bg-slate-800/50 border border-slate-700/60 rounded-2xl p-6">
        <p className="text-lg text-slate-100 leading-relaxed font-medium">{question.question}</p>
        {question.context && (
          <p className="mt-4 text-sm text-slate-400 leading-relaxed border-t border-slate-700/60 pt-4">
            {question.context}
          </p>
        )}
      </div>

      {/* Answer mode toggle */}
      <div>
        <div className="flex bg-slate-800/50 border border-slate-700/60 rounded-xl p-1 w-fit gap-1">
          {(['text', 'mcq'] as AnswerMode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                mode === m
                  ? 'bg-slate-700 text-slate-100'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              {m === 'text' ? 'Write Answer' : 'Multiple Choice'}
            </button>
          ))}
        </div>
      </div>

      {/* Answer input */}
      {mode === 'text' ? (
        <div>
          <textarea
            value={textAnswer}
            onChange={(e) => setTextAnswer(e.target.value)}
            placeholder="Structure your answer using the STAR framework (Situation → Task → Action → Result). Aim for 2-3 minutes of speaking time…"
            rows={7}
            className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder:text-slate-600 resize-none focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition-colors"
          />
          <div className="flex justify-between mt-1.5">
            <span className="text-xs text-slate-600">
              {textAnswer.trim().length < 50
                ? `${50 - textAnswer.trim().length} more characters to enable submit`
                : ''}
            </span>
            <span className="text-xs text-slate-600">{textAnswer.length} chars</span>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {question.choices.map((choice, i) => (
            <button
              key={i}
              onClick={() => setSelectedIndex(i)}
              className={`w-full text-left p-4 rounded-xl border transition-all duration-150 ${
                selectedIndex === i
                  ? 'border-indigo-500/60 bg-indigo-500/10 text-white'
                  : 'border-slate-700/60 bg-slate-800/40 text-slate-300 hover:border-slate-600/60 hover:text-slate-200'
              }`}
            >
              <span className="text-sm leading-relaxed">{choice}</span>
            </button>
          ))}
        </div>
      )}

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="w-full flex items-center justify-center gap-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition-all duration-200"
      >
        {loading ? (
          <>
            <Spinner size={18} />
            Analyzing your response…
          </>
        ) : (
          'Submit Answer'
        )}
      </button>
    </div>
  );
}
