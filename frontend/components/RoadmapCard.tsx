'use client';

import { Roadmap } from '@/types';
import { useRouter } from 'next/navigation';
import { BookOpen, CheckCircle, Clock, Trash2, ChevronRight } from 'lucide-react';
import api from '@/lib/api';
import { useRoadmapStore } from '@/store/useRoadmapStore';

interface Props {
  roadmap: Roadmap;
}

export default function RoadmapCard({ roadmap }: Props) {
  const router = useRouter();
  const { removeRoadmap } = useRoadmapStore();
  const progress = roadmap.totalDays > 0 ? Math.round((roadmap.currentDay / roadmap.totalDays) * 100) : 0;

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(`Delete "${roadmap.topic}" roadmap? This cannot be undone.`)) return;
    try {
      await api.delete(`/api/roadmaps/${roadmap.id}`);
      removeRoadmap(roadmap.id);
    } catch (err) {
      console.error('Failed to delete roadmap', err);
    }
  };

  return (
    <div
      onClick={() => router.push(`/roadmap/${roadmap.id}`)}
      className="glass-card p-6 cursor-pointer hover:border-sky-500/50 hover:glow-blue transition-all duration-300 group relative overflow-hidden"
    >
      {/* Background gradient accent bar at top */}
      <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${
        roadmap.isCompleted
          ? 'from-emerald-400 to-teal-400'
          : progress > 0
          ? 'from-sky-400 to-cyan-400'
          : 'from-slate-600 to-slate-500'
      }`} />

      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            roadmap.isCompleted ? 'bg-emerald-500/20' : 'bg-sky-500/20'
          }`}>
            {roadmap.isCompleted
              ? <CheckCircle className="w-5 h-5 text-emerald-400" />
              : <BookOpen className="w-5 h-5 text-sky-400" />}
          </div>
          <div>
            <h3 className="font-bold text-white text-lg group-hover:text-sky-300 transition-colors line-clamp-1">
              {roadmap.topic}
            </h3>
            <div className="flex items-center gap-1 text-slate-500 text-xs mt-0.5">
              <Clock className="w-3 h-3" />
              <span>{roadmap.totalDays} days</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleDelete}
            className="p-2 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-sky-400 transition-colors" />
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-slate-400 text-sm">
            {roadmap.isCompleted ? '✅ Completed!' : `Day ${roadmap.currentDay} of ${roadmap.totalDays}`}
          </span>
          <span className={`text-sm font-bold ${
            roadmap.isCompleted ? 'text-emerald-400' : 'text-sky-400'
          }`}>{progress}%</span>
        </div>
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              roadmap.isCompleted
                ? 'bg-gradient-to-r from-emerald-400 to-teal-400'
                : 'bg-gradient-to-r from-sky-400 to-cyan-400'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
