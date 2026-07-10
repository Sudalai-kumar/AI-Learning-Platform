'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useRoadmapStore } from '@/store/useRoadmapStore';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import DayAccordion from '@/components/DayAccordion';
import { Roadmap } from '@/types';
import {
  ArrowLeft, CheckCircle, Clock, BookOpen, Trophy,
  Loader2, BarChart3, Sparkles
} from 'lucide-react';
import Link from 'next/link';

export default function RoadmapDetailPage() {
  const params = useParams();
  const { activeRoadmap, setActiveRoadmap } = useRoadmapStore();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const roadmapId = params?.id as string;

  useEffect(() => {
    const fetchRoadmap = async () => {
      try {
        const { data } = await api.get<Roadmap>(`/api/roadmaps/${roadmapId}`);
        setActiveRoadmap(data);
      } catch (err: unknown) {
        if (err && typeof err === 'object' && 'response' in err) {
          const axiosErr = err as { response?: { status?: number } };
          if (axiosErr.response?.status === 404) {
            setError('Roadmap not found.');
          } else {
            setError('Failed to load roadmap. Please try again.');
          }
        } else {
          setError('Failed to load roadmap. Please try again.');
        }
      } finally {
        setIsLoading(false);
      }
    };
    if (roadmapId) {
      fetchRoadmap();
    }
    return () => setActiveRoadmap(null);
  }, [roadmapId, setActiveRoadmap]);

  const roadmap = activeRoadmap;
  const progress = roadmap && roadmap.totalDays > 0
    ? Math.round((roadmap.currentDay / roadmap.totalDays) * 100)
    : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-sky-400 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">Loading your roadmap...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !roadmap) {
    return (
      <div className="min-h-screen bg-slate-950">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="glass-card p-12">
            <p className="text-red-400 text-xl mb-6">{error || 'Roadmap not found.'}</p>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sky-400 hover:text-sky-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const completedDays = roadmap.dayPlans?.filter(d => d.isCompleted).length ?? 0;

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Back button */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </Link>

        {/* Roadmap Header Card */}
        <div className="glass-card p-8 mb-8 relative overflow-hidden animate-fadeInUp">
          {/* Decorative background glow */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative">
            <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {roadmap.isCompleted ? (
                    <span className="flex items-center gap-1.5 text-xs font-semibold bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/30">
                      <CheckCircle className="w-3 h-3" /> Completed
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-xs font-semibold bg-sky-500/20 text-sky-400 px-3 py-1 rounded-full border border-sky-500/30">
                      <Sparkles className="w-3 h-3" /> In Progress
                    </span>
                  )}
                </div>
                <h1 className="text-3xl font-black text-white">{roadmap.topic}</h1>
                <p className="text-slate-400 mt-1">
                  Created {new Date(roadmap.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'long', day: 'numeric'
                  })}
                </p>
              </div>

              {roadmap.isCompleted && (
                <div className="flex flex-col items-center gap-1">
                  <Trophy className="w-12 h-12 text-amber-400" />
                  <span className="text-amber-400 text-xs font-bold">COMPLETED!</span>
                </div>
              )}
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
                <div className="flex items-center justify-center gap-1.5 text-slate-400 text-xs mb-1">
                  <Clock className="w-3 h-3" />
                  <span>Duration</span>
                </div>
                <div className="text-xl font-bold text-white">{roadmap.totalDays}d</div>
              </div>
              <div className="text-center p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
                <div className="flex items-center justify-center gap-1.5 text-slate-400 text-xs mb-1">
                  <BookOpen className="w-3 h-3" />
                  <span>Completed</span>
                </div>
                <div className="text-xl font-bold text-emerald-400">{completedDays}</div>
              </div>
              <div className="text-center p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
                <div className="flex items-center justify-center gap-1.5 text-slate-400 text-xs mb-1">
                  <BarChart3 className="w-3 h-3" />
                  <span>Progress</span>
                </div>
                <div className={`text-xl font-bold ${roadmap.isCompleted ? 'text-emerald-400' : 'text-sky-400'}`}>
                  {progress}%
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">
                  {roadmap.isCompleted ? 'All days mastered! 🎉' : `Day ${roadmap.currentDay} of ${roadmap.totalDays}`}
                </span>
                <span className={`font-bold ${roadmap.isCompleted ? 'text-emerald-400' : 'text-sky-400'}`}>
                  {progress}%
                </span>
              </div>
              <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    roadmap.isCompleted
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-400'
                      : 'bg-gradient-to-r from-sky-400 to-cyan-400'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Roadmap Completed Banner */}
        {roadmap.isCompleted && (
          <div className="mb-8 p-6 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 rounded-2xl text-center animate-fadeInUp">
            <Trophy className="w-12 h-12 text-amber-400 mx-auto mb-3" />
            <h2 className="text-2xl font-black text-white mb-1">🎉 Roadmap Complete!</h2>
            <p className="text-emerald-300">
              You&apos;ve mastered <span className="font-bold">{roadmap.topic}</span>. Outstanding work!
            </p>
          </div>
        )}

        {/* Day Plans */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-sky-400" />
            Daily Curriculum
          </h2>

          {roadmap.dayPlans && roadmap.dayPlans.length > 0 ? (
            roadmap.dayPlans.map((dayPlan) => {
              // A day is unlocked if it's the next day to complete or already done
              const isUnlocked = dayPlan.dayNumber <= roadmap.currentDay + 1;
              return (
                <DayAccordion
                  key={dayPlan.id}
                  dayPlan={dayPlan}
                  isUnlocked={isUnlocked}
                />
              );
            })
          ) : (
            <div className="glass-card p-8 text-center">
              <p className="text-slate-400">No day plans found for this roadmap.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
