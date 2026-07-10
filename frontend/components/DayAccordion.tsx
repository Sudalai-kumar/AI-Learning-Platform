'use client';

import { useState } from 'react';
import { DayPlan } from '@/types';
import QuizEngine from './QuizEngine';
import api from '@/lib/api';
import {
  ChevronDown, ChevronUp, BookOpen, Code2,
  CheckCircle, Lock, Flame, Sparkles, Play, ExternalLink,
  FileText, Check, Terminal, Loader2
} from 'lucide-react';

interface Props {
  dayPlan: DayPlan;
  isUnlocked: boolean;
}

export default function DayAccordion({ dayPlan, isUnlocked }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showStrategyTemplate, setShowStrategyTemplate] = useState(false);
  const [eli5, setEli5] = useState<string | null>(null);
  const [isEli5Loading, setIsEli5Loading] = useState(false);
  const [showEli5, setShowEli5] = useState(false);

  const youtubeUrl = dayPlan.youtubeVideoId
    ? `https://www.youtube.com/watch?v=${dayPlan.youtubeVideoId}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(dayPlan.resourceSearchQuery || dayPlan.title)}`;

  const docsUrl = `https://www.google.com/search?q=${encodeURIComponent(dayPlan.title + " documentation tutorial")}`;

  const handleELI5 = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (eli5) {
      setShowEli5(!showEli5);
      return;
    }
    setIsEli5Loading(true);
    try {
      const { data } = await api.post(`/api/days/${dayPlan.id}/eli5`);
      setEli5(data.explanation);
      setShowEli5(true);
    } catch (err) {
      console.error("Failed to fetch ELI5", err);
    } finally {
      setIsEli5Loading(false);
    }
  };

  const handleStrategyTemplate = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowStrategyTemplate(!showStrategyTemplate);
  };

  const handleTriggerQuiz = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowQuiz(!showQuiz);
  };

  const handleCommit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
  };

  return (
    <div className={`rounded-xl border transition-all duration-300 ${
      dayPlan.isCompleted
        ? 'border-emerald-500/30 bg-emerald-500/5'
        : isOpen
        ? 'border-sky-500/40 bg-slate-900/60'
        : 'border-slate-800 bg-slate-900/40 hover:border-slate-700'
    } ${!isUnlocked ? 'opacity-60' : ''}`}>

      {/* Accordion Header */}
      <button
        onClick={() => isUnlocked && setIsOpen(!isOpen)}
        disabled={!isUnlocked}
        className="w-full flex items-center gap-4 p-5 text-left"
      >
        {/* Day Circular Status Indicator */}
        <div className="flex-shrink-0">
          {dayPlan.isCompleted ? (
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center text-emerald-400">
              <Check className="w-3.5 h-3.5 stroke-[3]" />
            </div>
          ) : !isUnlocked ? (
            <div className="w-6 h-6 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-slate-500">
              <Lock className="w-3 h-3" />
            </div>
          ) : (
            <div className="w-6 h-6 rounded-full border-2 border-sky-500/40 hover:border-sky-500 transition-colors flex items-center justify-center" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 text-xs font-semibold tracking-wider uppercase font-mono">
              DAY {dayPlan.dayNumber} ☕ | focus: {dayPlan.focus || 'Mastery'}
            </span>
          </div>
          <h2 className={`font-black text-xl mt-1 tracking-tight ${
            dayPlan.isCompleted ? 'text-emerald-300' : isUnlocked ? 'text-white' : 'text-slate-500'
          }`}>{dayPlan.title}</h2>
        </div>

        {isUnlocked && (
          <div className="text-slate-500 hover:text-white transition-colors">
            {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </div>
        )}
      </button>

      {/* Accordion Body */}
      {isOpen && isUnlocked && (
        <div className="px-6 pb-6 space-y-6 border-t border-slate-800/50 pt-6">

          {/* Row 1: Grid for Architecture & Coding Challenge */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Architecture Concept Card */}
            <div className="bg-slate-900/80 border border-slate-800/80 p-5 rounded-2xl relative flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-indigo-400">
                    <BookOpen className="w-4 h-4" />
                    <span className="text-xs font-bold tracking-widest uppercase">Architecture Concept</span>
                  </div>
                  <button
                    onClick={handleELI5}
                    disabled={isEli5Loading}
                    className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 hover:border-emerald-500/60 text-emerald-400 rounded-lg text-xs font-semibold transition-all disabled:opacity-60"
                  >
                    {isEli5Loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>ELI5</span>
                  </button>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">{dayPlan.learnConcept}</p>
              </div>

              {/* Inline ELI5 Panel */}
              {showEli5 && eli5 && (
                <div className="mt-4 pt-4 border-t border-slate-800/60 bg-indigo-500/5 rounded-xl p-4 text-xs leading-relaxed text-slate-300 animate-fadeInUp">
                  <div className="flex items-center gap-1.5 mb-2 text-indigo-300 font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Simple Analogy Mentor</span>
                  </div>
                  {eli5}
                </div>
              )}
            </div>

            {/* Practical Coding Challenge Card */}
            <div className="bg-slate-900/80 border border-slate-800/80 p-5 rounded-2xl relative flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-cyan-400">
                    <Code2 className="w-4 h-4" />
                    <span className="text-xs font-bold tracking-widest uppercase">Physical Coding Challenge</span>
                  </div>
                  <button
                    onClick={handleStrategyTemplate}
                    className="flex items-center gap-1.5 px-3 py-1 bg-sky-500/10 border border-sky-500/30 hover:bg-sky-500/20 hover:border-sky-500/60 text-sky-400 rounded-lg text-xs font-semibold transition-all"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>Strategy Template</span>
                  </button>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">{dayPlan.practicalTask}</p>
              </div>

              {/* Inline Strategy Template */}
              {showStrategyTemplate && (
                <div className="mt-4 pt-4 border-t border-slate-800/60 animate-fadeInUp">
                  <pre className="text-[11px] font-mono text-emerald-300 bg-slate-950 p-4 rounded-xl overflow-x-auto border border-slate-800/60 scrollbar-hide max-h-48 overflow-y-auto">
                    <code>{dayPlan.strategyTemplate || '// No strategy template provided for this day.'}</code>
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* Row 2: Hardening Steps Card */}
          {dayPlan.hardeningSteps && dayPlan.hardeningSteps.length > 0 && (
            <div className="bg-slate-900/80 border border-slate-800/80 p-5 rounded-2xl">
              <div className="flex items-center gap-2 text-amber-500 mb-3">
                <Flame className="w-4 h-4" />
                <span className="text-xs font-bold tracking-widest uppercase">Implementation Hardening Steps</span>
              </div>
              <div className="space-y-2">
                {dayPlan.hardeningSteps.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-sm text-slate-300">
                    <span className="text-amber-500 select-none font-bold">→</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Row 3: Guides Section */}
          <div className="space-y-3">
            <div className="text-center">
              <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">Technical Documentation Guides</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* YouTube Link */}
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between border border-slate-800/80 bg-slate-900/40 p-4 rounded-xl hover:border-slate-700 hover:bg-slate-900/60 transition-all group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500 group-hover:bg-red-500/20 transition-all flex-shrink-0">
                    <Play className="w-4 h-4 fill-current" />
                  </div>
                  <span className="text-sm font-semibold text-slate-300 truncate">
                    {dayPlan.youtubeVideoTitle || `${dayPlan.resourceSearchQuery || dayPlan.title} Tutorial`}
                  </span>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors flex-shrink-0" />
              </a>

              {/* Docs Link */}
              <a
                href={docsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between border border-slate-800/80 bg-slate-900/40 p-4 rounded-xl hover:border-slate-700 hover:bg-slate-900/60 transition-all group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center text-sky-400 group-hover:bg-sky-500/20 transition-all flex-shrink-0">
                    <ExternalLink className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-semibold text-slate-300 truncate">
                    {dayPlan.title} Documentation Starter
                  </span>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors flex-shrink-0" />
              </a>
            </div>
          </div>

          {/* Row 4: Knowledge Gate Assessment */}
          <div className="bg-[#0B132B]/40 border border-indigo-950/40 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-400">
                <FileText className="w-4 h-4" />
                <span className="text-xs font-bold tracking-widest uppercase">Knowledge Gate Assessment</span>
              </div>
              <p className="text-slate-400 text-xs">Unlock course progression by running a 10-question AI system validation sweep.</p>
            </div>
            
            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 w-full md:w-auto">
              <button
                onClick={handleTriggerQuiz}
                className={`flex items-center justify-center gap-2 px-5 py-2.5 border rounded-xl text-sm font-bold transition-all ${
                  showQuiz
                    ? 'bg-slate-800 border-slate-700 text-slate-300'
                    : 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/60'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>{showQuiz ? 'Close Assessment' : 'Trigger Assessment Sweep'}</span>
              </button>

              {(dayPlan.isCompleted || (dayPlan.quizRecord && dayPlan.quizRecord.passed)) && (
                <button
                  onClick={handleCommit}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-sm transition-all"
                >
                  <CheckCircle className="w-4 h-4 stroke-[3]" />
                  <span>Commit Day {dayPlan.dayNumber} to Database</span>
                </button>
              )}
            </div>
          </div>

          {/* Quiz Sweeper Content */}
          {showQuiz && (
            <div className="mt-4 pt-4 border-t border-slate-800/50 animate-fadeInUp">
              <QuizEngine
                dayPlanId={dayPlan.id}
                isCompleted={dayPlan.isCompleted}
                existingQuizJson={dayPlan.quizRecord?.generatedQuestionsJson ?? null}
                existingScore={dayPlan.quizRecord?.userScore ?? null}
                existingPassed={dayPlan.quizRecord?.passed ?? null}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
