'use client';

import { useState } from 'react';
import api from '@/lib/api';
import { useRoadmapStore } from '@/store/useRoadmapStore';
import { QuizQuestion, QuizSubmitResponse } from '@/types';
import { FileQuestion, Loader2, CheckCircle, XCircle, Trophy, RefreshCw } from 'lucide-react';

interface Props {
  dayPlanId: number;
  isCompleted: boolean;
  existingQuizJson?: string | null;
  existingScore?: number | null;
  existingPassed?: boolean | null;
}

export default function QuizEngine({
  dayPlanId,
  isCompleted,
  existingQuizJson,
  existingScore,
  existingPassed,
}: Props) {
  const { updateDayCompletion } = useRoadmapStore();
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(
    existingQuizJson ? (() => { try { return JSON.parse(existingQuizJson).questions; } catch { return null; } })() : null
  );
  const [selected, setSelected] = useState<(number | null)[]>(Array(10).fill(null));
  const [result, setResult] = useState<QuizSubmitResponse | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showExplanations, setShowExplanations] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError('');
    setResult(null);
    setSelected(Array(10).fill(null));
    setShowExplanations(false);
    try {
      const { data } = await api.post(`/api/days/${dayPlanId}/quiz/generate`);
      const parsed = JSON.parse(data.questionsJson);
      setQuestions(parsed.questions);
    } catch {
      setError('Failed to generate quiz. Try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelect = (qIdx: number, optIdx: number) => {
    if (result) return; // Quiz already submitted
    setSelected(prev => prev.map((v, i) => (i === qIdx ? optIdx : v)));
  };

  const handleSubmit = async () => {
    if (!questions) return;
    const allAnswered = selected.slice(0, questions.length).every(s => s !== null);
    if (!allAnswered) {
      setError('Please answer all questions before submitting.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      const { data } = await api.post<QuizSubmitResponse>(`/api/days/${dayPlanId}/quiz/submit`, {
        selectedAnswers: selected.slice(0, questions.length),
      });
      setResult(data);
      if (data.passed) {
        updateDayCompletion(dayPlanId, data.currentDayProgress);
      }
    } catch {
      setError('Failed to submit quiz.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Already completed state
  if (isCompleted && existingPassed) {
    return (
      <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
        <Trophy className="w-5 h-5 text-emerald-400" />
        <div>
          <p className="text-emerald-300 font-semibold text-sm">Day Completed! 🎉</p>
          {existingScore !== null && existingScore !== undefined && (
            <p className="text-emerald-400/70 text-xs">Score: {existingScore}/10</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Generate Quiz Button */}
      {!questions && (
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/30 hover:border-amber-500/60 hover:bg-amber-500/20 text-amber-300 rounded-lg text-sm font-medium transition-all disabled:opacity-60"
        >
          {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileQuestion className="w-4 h-4" />}
          {isGenerating ? 'Generating 10 questions...' : '📝 Generate Knowledge Quiz'}
        </button>
      )}

      {error && <p className="text-red-400 text-sm">{error}</p>}

      {/* Quiz Questions */}
      {questions && !result && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h4 className="text-white font-semibold text-sm">Knowledge Quiz — {questions.length} Questions</h4>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="flex items-center gap-1 text-slate-500 hover:text-slate-300 text-xs transition-colors"
            >
              <RefreshCw className="w-3 h-3" /> Regenerate
            </button>
          </div>

          {questions.map((q, qi) => (
            <div key={qi} className="bg-slate-800/50 rounded-xl p-4 space-y-3">
              <p className="text-slate-200 text-sm font-medium">
                <span className="text-sky-400 font-bold">{qi + 1}. </span>{q.question}
              </p>
              <div className="grid gap-2">
                {q.options.map((opt, oi) => (
                  <button
                    key={oi}
                    onClick={() => handleSelect(qi, oi)}
                    className={`text-left px-4 py-2.5 rounded-lg text-sm transition-all border ${
                      selected[qi] === oi
                        ? 'bg-sky-500/20 border-sky-500/60 text-sky-200'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                    }`}
                  >
                    <span className="font-bold text-slate-500 mr-2">{String.fromCharCode(65 + oi)}.</span>
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <button
            onClick={handleSubmit}
            disabled={isSubmitting || selected.slice(0, questions.length).some(s => s === null)}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {isSubmitting ? 'Grading...' : 'Submit Answers'}
          </button>

          <p className="text-center text-slate-500 text-xs">
            You need 8/10 (80%) to complete this day
          </p>
        </div>
      )}

      {/* Results */}
      {result && questions && (
        <div className="space-y-4 animate-fadeInUp">
          <div className={`p-5 rounded-xl border ${
            result.passed
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : 'bg-red-500/10 border-red-500/30'
          }`}>
            <div className="flex items-center gap-3 mb-2">
              {result.passed
                ? <Trophy className="w-6 h-6 text-emerald-400" />
                : <XCircle className="w-6 h-6 text-red-400" />}
              <div>
                <p className={`font-bold ${result.passed ? 'text-emerald-300' : 'text-red-300'}`}>
                  {result.passed ? '🎉 Passed!' : '❌ Not Yet'}
                </p>
                <p className="text-slate-400 text-sm">{result.message}</p>
              </div>
            </div>
            <div className={`text-4xl font-black text-center mt-2 ${result.passed ? 'text-emerald-400' : 'text-red-400'}`}>
              {result.score}/{result.totalQuestions}
            </div>
          </div>

          <button
            onClick={() => setShowExplanations(!showExplanations)}
            className="text-sm text-slate-400 hover:text-slate-200 underline transition-colors"
          >
            {showExplanations ? 'Hide' : 'Show'} answer explanations
          </button>

          {showExplanations && (
            <div className="space-y-3">
              {questions.map((q, qi) => {
                const isCorrect = selected[qi] === q.correctIndex;
                return (
                  <div key={qi} className={`rounded-xl p-4 border text-sm ${
                    isCorrect
                      ? 'bg-emerald-500/5 border-emerald-500/20'
                      : 'bg-red-500/5 border-red-500/20'
                  }`}>
                    <div className="flex items-start gap-2 mb-2">
                      {isCorrect
                        ? <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                        : <XCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />}
                      <p className="text-slate-200 font-medium">{q.question}</p>
                    </div>
                    {!isCorrect && selected[qi] !== null && (
                      <p className="text-slate-400 ml-6 text-xs mb-1">
                        Your answer: <span className="text-red-400">{q.options[selected[qi]!]}</span>
                      </p>
                    )}
                    <p className="text-slate-400 ml-6 text-xs mb-2">
                      Correct: <span className="text-emerald-400">{q.options[q.correctIndex]}</span>
                    </p>
                    <p className="text-slate-500 ml-6 text-xs italic">{q.explanation}</p>
                  </div>
                );
              })}
            </div>
          )}

          {!result.passed && (
            <button
              onClick={handleGenerate}
              className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Try Again with New Questions
            </button>
          )}
        </div>
      )}
    </div>
  );
}
