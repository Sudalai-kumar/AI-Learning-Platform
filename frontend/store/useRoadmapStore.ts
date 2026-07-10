import { create } from 'zustand';
import { Roadmap } from '@/types';

interface RoadmapState {
  roadmaps: Roadmap[];
  activeRoadmap: Roadmap | null;
  setRoadmaps: (roadmaps: Roadmap[]) => void;
  setActiveRoadmap: (roadmap: Roadmap | null) => void;
  updateDayCompletion: (dayPlanId: number, currentDayProgress: number) => void;
  addRoadmap: (roadmap: Roadmap) => void;
  removeRoadmap: (id: number) => void;
}

export const useRoadmapStore = create<RoadmapState>((set) => ({
  roadmaps: [],
  activeRoadmap: null,
  setRoadmaps: (roadmaps) => set({ roadmaps }),
  setActiveRoadmap: (roadmap) => set({ activeRoadmap: roadmap }),
  updateDayCompletion: (dayPlanId, currentDayProgress) =>
    set((state) => ({
      activeRoadmap: state.activeRoadmap
        ? {
            ...state.activeRoadmap,
            currentDay: currentDayProgress,
            dayPlans: state.activeRoadmap.dayPlans?.map((day) =>
              day.id === dayPlanId ? { ...day, isCompleted: true } : day
            ),
          }
        : null,
    })),
  addRoadmap: (roadmap) =>
    set((state) => ({ roadmaps: [roadmap, ...state.roadmaps] })),
  removeRoadmap: (id) =>
    set((state) => ({ roadmaps: state.roadmaps.filter((r) => r.id !== id) })),
}));
