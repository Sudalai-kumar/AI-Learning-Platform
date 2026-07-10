'use client';

import { useState } from 'react';
import api from '@/lib/api';
import { Sparkles, Loader2, ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  dayPlanId: number;
}

export default function AIActionPanel({ dayPlanId }: Props) {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [error, setError] = useState('');

  const handleELI5 = async () => {
    if (explanation) {
      setIsExpanded(!isExpanded);
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const { data } = await api.post(`/api/days/${dayPlanId}/eli5`);
      setExplanation(data.explanation);
      setIsExpanded(true);
    } catch {
      setError('Failed to get explanation. Try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <button
        onClick={handleELI5}
        disabled={isLoading}
        className="flex items-center gap-2 px-4 py-2 bg-purple-500/10 border border-purple-500/30 hover:border-purple-500/60 hover:bg-purple-500/20 text-purple-300 rounded-lg text-sm font-medium transition-all disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Sparkles className="w-4 h-4" />
        )}
        ✨ Explain Like I&apos;m 5
        {explanation && (
          isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />
        )}
      </button>

      {error && (
        <p className="text-red-400 text-sm">{error}</p>
      )}

      {explanation && isExpanded && (
        <div className="bg-purple-500/5 border border-purple-500/20 rounded-xl p-5 animate-fadeInUp">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-purple-400" />
            </div>
            <span className="text-purple-300 font-semibold text-sm">Simple Explanation</span>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{explanation}</p>
        </div>
      )}
    </div>
  );
}
