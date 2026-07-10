'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRoadmapStore } from '@/store/useRoadmapStore';
import api from '@/lib/api';
import { X, Sparkles, Loader2, BookOpen } from 'lucide-react';

const DURATION_OPTIONS = [7, 14, 21, 30];

interface Props {
  onClose: () => void;
}

export default function GeneratorModal({ onClose }: Props) {
  const router = useRouter();
  const { addRoadmap } = useRoadmapStore();
  const [topic, setTopic] = useState('');
  const [duration, setDuration] = useState(14);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setError('');
    setIsLoading(true);
    try {
      const { data } = await api.post('/api/roadmaps/generate', {
        topic: topic.trim(),
        durationDays: duration,
      });
      addRoadmap(data);
      router.push(`/roadmap/${data.id}`);
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosErr = err as { response?: { data?: { message?: string } } };
        setError(axiosErr.response?.data?.message || 'Failed to generate roadmap. Check your API key.');
      } else {
        setError('Failed to generate roadmap. Check your API key.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-lg glass-card p-8 animate-fadeInUp">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-sky-400 to-emerald-400 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/25">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Generate New Roadmap</h2>
            <p className="text-slate-400 text-sm">AI will craft a personalized curriculum for you</p>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Topic Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">
              What do you want to master? *
            </label>
            <div className="relative">
              <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Spring Boot, Docker, React, System Design..."
                required
                disabled={isLoading}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-all disabled:opacity-60"
              />
            </div>
          </div>

          {/* Duration Selector */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-300">
              Duration: <span className="text-sky-400 font-bold">{duration} days</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {DURATION_OPTIONS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDuration(d)}
                  disabled={isLoading}
                  className={`py-2 rounded-lg text-sm font-semibold transition-all ${
                    duration === d
                      ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/25'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
            <input
              type="range"
              min={3}
              max={60}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              disabled={isLoading}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500"
            />
          </div>

          {/* Loading state */}
          {isLoading && (
            <div className="bg-sky-500/10 border border-sky-500/30 rounded-lg p-4 text-center">
              <Loader2 className="w-6 h-6 animate-spin text-sky-400 mx-auto mb-2" />
              <p className="text-sky-300 text-sm font-medium">AI is crafting your {duration}-day curriculum...</p>
              <p className="text-slate-500 text-xs mt-1">This may take 15-30 seconds</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || !topic.trim()}
            className="w-full bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 text-base"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            {isLoading ? 'Generating...' : `Generate ${duration}-Day Roadmap`}
          </button>
        </form>
      </div>
    </div>
  );
}
