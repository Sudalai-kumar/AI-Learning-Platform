export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
}

export interface DayPlan {
  id: number;
  dayNumber: number;
  title: string;
  learnConcept: string;
  practicalTask: string;
  resourceSearchQuery: string;
  youtubeVideoId: string | null;
  youtubeVideoTitle: string | null;
  youtubeThumbnailUrl: string | null;
  focus: string | null;
  hardeningSteps: string[] | null;
  strategyTemplate: string | null;
  isCompleted: boolean;
  quizRecord: QuizSummary | null;
}

export interface QuizSummary {
  id: number;
  userScore: number;
  passed: boolean;
  generatedQuestionsJson: string;
}

export interface Roadmap {
  id: number;
  topic: string;
  totalDays: number;
  currentDay: number;
  isCompleted: boolean;
  createdAt: string;
  dayPlans?: DayPlan[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizSubmitResponse {
  score: number;
  totalQuestions: number;
  passed: boolean;
  message: string;
  currentDayProgress: number;
  roadmapCompleted: boolean;
}
