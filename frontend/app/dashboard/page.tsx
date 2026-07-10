'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useRoadmapStore } from '@/store/useRoadmapStore';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import RoadmapCard from '@/components/RoadmapCard';
import GeneratorModal from '@/components/GeneratorModal';
import { Roadmap } from '@/types';
import {
  Plus, Sparkles, Trophy, BookOpen, Zap,
  TrendingUp, Loader2
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { roadmaps, setRoadmaps } = useRoadmapStore();
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRoadmaps = async () => {
      try {
        const { data } = await api.get<Roadmap[]>('/api/roadmaps');
        setRoadmaps(data);
      } catch {
        setError('Failed to load roadmaps. Please refresh.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchRoadmaps();
  }, [setRoadmaps]);

  const completedCount = roadmaps.filter(r => r.isCompleted).length;
  const activeCount = roadmaps.filter(r => !r.isCompleted && r.currentDay > 0).length;
  const totalDaysLearned = roadmaps.reduce((sum, r) => sum + r.currentDay, 0);

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Hero Header */}
        <div className="mb-10 animate-fadeInUp">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-black text-white">
                Welcome back,{' '}
                <span className="gradient-text">{user?.username ?? 'Learner'}</span>! 👋
              </h1>
              <p className="text-slate-400 mt-2 text-lg">
                Your AI-powered learning journey continues.
              </p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 text-white font-bold px-6 py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              New Roadmap
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[
            {
              icon: <BookOpen className="w-5 h-5 text-sky-400" />,
              label: 'Total Roadmaps',
              value: roadmaps.length,
              color: 'sky',
              bg: 'bg-sky-500/10',
              border: 'border-sky-500/20',
            },
            {
              icon: <Zap className="w-5 h-5 text-amber-400" />,
              label: 'Active',
              value: activeCount,
              color: 'amber',
              bg: 'bg-amber-500/10',
              border: 'border-amber-500/20',
            },
            {
              icon: <Trophy className="w-5 h-5 text-emerald-400" />,
              label: 'Completed',
              value: completedCount,
              color: 'emerald',
              bg: 'bg-emerald-500/10',
              border: 'border-emerald-500/20',
            },
            {
              icon: <TrendingUp className="w-5 h-5 text-purple-400" />,
              label: 'Days Learned',
              value: totalDaysLearned,
              color: 'purple',
              bg: 'bg-purple-500/10',
              border: 'border-purple-500/20',
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`glass-card p-5 ${stat.bg} border ${stat.border}`}
            >
              <div className="flex items-center gap-3 mb-2">
                {stat.icon}
                <span className="text-slate-400 text-sm">{stat.label}</span>
              </div>
              <div className="text-3xl font-black text-white">{stat.value}</div>
            </div>
          ))}
        </div>

        {/* Roadmaps Section */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-sky-400" />
              Your Learning Roadmaps
            </h2>
            {roadmaps.length > 0 && (
              <span className="text-slate-500 text-sm">{roadmaps.length} roadmap{roadmaps.length !== 1 ? 's' : ''}</span>
            )}
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <Loader2 className="w-10 h-10 animate-spin text-sky-400 mx-auto mb-4" />
                <p className="text-slate-400">Loading your roadmaps...</p>
              </div>
            </div>
          ) : error ? (
            <div className="glass-card p-8 text-center">
              <p className="text-red-400">{error}</p>
            </div>
          ) : roadmaps.length === 0 ? (
            /* Empty state */
            <div className="glass-card p-16 text-center border-dashed">
              <div className="w-20 h-20 bg-gradient-to-br from-sky-400/20 to-emerald-400/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Sparkles className="w-10 h-10 text-sky-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">No roadmaps yet</h3>
              <p className="text-slate-400 mb-8 max-w-sm mx-auto">
                Generate your first AI-powered learning roadmap and start your journey today.
              </p>
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 text-white font-bold px-8 py-4 rounded-xl transition-all duration-200 shadow-lg shadow-sky-500/25"
              >
                <Plus className="w-5 h-5" />
                Generate First Roadmap
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {roadmaps.map((roadmap) => (
                <RoadmapCard key={roadmap.id} roadmap={roadmap} />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Generator Modal */}
      {showModal && <GeneratorModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
