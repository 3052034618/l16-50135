export type LearningStatus = 'not_started' | 'in_progress' | 'completed' | 'expired';

export interface LearningProgress {
  id: string;
  userId: string;
  courseId: string;
  status: LearningStatus;
  progressPercent: number;
  completedChapters: string[];
  completedMaterials: string[];
  lastStudyTime?: string;
  totalStudyMinutes: number;
  deadline?: string;
  assignedAt: string;
  completedAt?: string;
  expiredAt?: string;
}

export interface UserAnswer {
  questionId: string;
  answer: string | string[];
  isCorrect: boolean;
  score: number;
}

export interface ExamAttempt {
  id: string;
  userId: string;
  courseId: string;
  quizId: string;
  attemptNumber: number;
  answers: UserAnswer[];
  score: number;
  totalScore: number;
  isPassed: boolean;
  startedAt: string;
  submittedAt: string;
  durationSeconds: number;
}

export interface ExamState {
  attemptId: string;
  quizId: string;
  courseId: string;
  currentQuestionIndex: number;
  answers: Record<string, string | string[]>;
  remainingSeconds: number;
  isSubmitted: boolean;
  startedAt: string;
}

export interface ArchiveRecord {
  id: string;
  userId: string;
  type: 'course' | 'exam' | 'certificate' | 'reminder';
  title: string;
  description: string;
  relatedId: string;
  date: string;
  metadata?: Record<string, any>;
}
