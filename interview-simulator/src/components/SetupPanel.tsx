'use client';

import { Difficulty, QuestionType, SetupConfig } from '@/lib/types';
import Spinner from './Spinner';

interface Props {
  config: SetupConfig;
  onChange: (config: SetupConfig) => void;
  onGenerate: () => void;
  loading: boolean;
}

const QUESTION_TYPES: { value: QuestionType; label: string; description: string }[] = [
  { value: 'behavioral', label: 'Behavioral', description: 'STAR framework — leadership, decisions, results' },
  { value: 'case', label: 'Case', description: 'Business scenarios — strategy, trade-offs, judgment' },
  { value: 'situational', label: 'Situational', description: 'Hypothetical scenarios — what would you do?' },
];

const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  Easy: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  Medium: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  Hard: 'border-red-500/40 bg-red-500/10 text-red-300',
};

export default function SetupPanel({ config, onChange, onGenerate, loading }: Props) {
  return (
    <div className="space-y-8">
      {/* Question type */}
      <div>
        <label className="block text-sm font-semibold text-slate-300 mb-3 tracking-wide uppercase text-xs">
          Question Type
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {QUESTION_TYPES.map((qt) => (
            <button
              key={qt.value}
              onClick={() => onChange({ ...config, type: qt.value })}
              className={`text-left p-4 rounded-xl border transition-all duration-150 ${
                config.type === qt.value
                  ? 'border-indigo-500/60 bg-indigo-500/10 text-white'
                  : 'border-slate-700/60 bg-slate-800/40 text-slate-400 hover:border-slate-600/60 hover:text-slate-300'
              }`}
            >
              <div className="font-semibold text-sm mb-1">{qt.label}</div>
              <div className="text-xs leading-relaxed opacity-75">{qt.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty */}
      <div>
        <label className="block text-sm font-semibold text-slate-300 mb-3 tracking-wide uppercase text-xs">
          Difficulty
        </label>
        <div className="flex gap-3">
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              onClick={() => onChange({ ...config, difficulty: d })}
              className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all duration-150 ${
                config.difficulty === d
                  ? DIFFICULTY_COLORS[d]
                  : 'border-slate-700/60 bg-slate-800/40 text-slate-400 hover:border-slate-600/60 hover:text-slate-300'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Job description */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-2 tracking-wide uppercase">
          Job Description{' '}
          <span className="normal-case font-normal text-slate-500 ml-1">— optional</span>
        </label>
        <textarea
          value={config.jobDescription}
          onChange={(e) => onChange({ ...config, jobDescription: e.target.value })}
          placeholder="Paste a job posting, role description, or company context here to receive questions tailored to that specific opportunity…"
          rows={4}
          className="w-full bg-slate-800/50 border border-slate-700/60 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder:text-slate-600 resize-none focus:outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30 transition-colors"
        />
      </div>

      {/* Generate button */}
      <button
        onClick={onGenerate}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-600/50 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-900/20"
      >
        {loading ? (
          <>
            <Spinner size={18} />
            Generating question…
          </>
        ) : (
          <>
            Generate Question
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </>
        )}
      </button>
    </div>
  );
}
