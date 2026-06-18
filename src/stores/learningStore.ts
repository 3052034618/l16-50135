import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  LearningProgress,
  LearningStatus,
  ExamAttempt,
  UserAnswer,
  Question,
  Course,
  Material,
} from '@/types';
import { learningProgress as mockProgress } from '@/mocks/progress';
import { useCourseStore } from './courseStore';
import { useAuthStore } from './authStore';

interface ExamResult {
  attempt: ExamAttempt;
  correctCount: number;
  wrongAnswers: {
    question: Question;
    userAnswer: string | string[];
    correctAnswer: string | string[];
  }[];
}

interface LearningStore {
  progressList: LearningProgress[];
  examAttempts: ExamAttempt[];
  activeExam: {
    courseId: string;
    quizId: string;
    startedAt: string;
    answers: Map<string, string | string[]>;
  } | null;

  getMyCourses: (userId?: string) => LearningProgress[];
  getMyCoursesByStatus: (status: LearningStatus, userId?: string) => LearningProgress[];
  getProgress: (userId: string, courseId: string) => LearningProgress | undefined;
  getProgressById: (id: string) => LearningProgress | undefined;
  assignCourseToUser: (userId: string, courseId: string, deadline?: string) => LearningProgress;
  updateProgress: (progressId: string, updates: Partial<LearningProgress>) => LearningProgress | undefined;

  completeMaterial: (progressId: string, chapterId: string, materialId: string) => LearningProgress | undefined;
  completeChapter: (progressId: string, chapterId: string) => LearningProgress | undefined;

  startExam: (courseId: string) => boolean;
  setAnswer: (questionId: string, answer: string | string[]) => void;
  submitExam: (courseId: string) => ExamResult | null;
  getExamAttempts: (userId: string, courseId: string) => ExamAttempt[];
  getLatestAttempt: (userId: string, courseId: string) => ExamAttempt | undefined;
  canRetakeExam: (userId: string, courseId: string) => boolean;

  calculateProgressPercent: (course: Course, progress: LearningProgress) => number;
  checkCourseCompletionEligibility: (progressId: string) => boolean;
  completeCourse: (progressId: string) => LearningProgress | undefined;

  getOverdueProgress: () => LearningProgress[];
  getProgressByDepartment: (departmentId: string) => LearningProgress[];
}

const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const arraysEqual = (a: string[], b: string[]) => {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((val, idx) => val === sortedB[idx]);
};

const checkAnswerCorrect = (question: Question, userAnswer: string | string[]): boolean => {
  if (question.type === 'multiple') {
    const ua = Array.isArray(userAnswer) ? userAnswer : [userAnswer];
    const ca = Array.isArray(question.correctAnswer) ? question.correctAnswer : [question.correctAnswer];
    return arraysEqual(ua, ca);
  } else {
    const ua = Array.isArray(userAnswer) ? userAnswer[0] : userAnswer;
    return ua === question.correctAnswer;
  }
};

export const useLearningStore = create<LearningStore>()(
  persist(
    (set, get) => ({
      progressList: mockProgress,
      examAttempts: [],
      activeExam: null,

      getMyCourses: (userId) => {
        const uid = userId || useAuthStore.getState().user?.id;
        if (!uid) return [];
        return get().progressList.filter((p) => p.userId === uid);
      },

      getMyCoursesByStatus: (status, userId) => {
        return get().getMyCourses(userId).filter((p) => p.status === status);
      },

      getProgress: (userId, courseId) => {
        return get().progressList.find((p) => p.userId === userId && p.courseId === courseId);
      },

      getProgressById: (id) => {
        return get().progressList.find((p) => p.id === id);
      },

      assignCourseToUser: (userId, courseId, deadline) => {
        const existing = get().getProgress(userId, courseId);
        if (existing) return existing;

        const newProgress: LearningProgress = {
          id: generateId('prog'),
          userId,
          courseId,
          status: 'not_started',
          progressPercent: 0,
          completedChapters: [],
          completedMaterials: [],
          totalStudyMinutes: 0,
          assignedAt: new Date().toISOString(),
          deadline,
        };

        set((state) => ({ progressList: [newProgress, ...state.progressList] }));
        return newProgress;
      },

      updateProgress: (progressId, updates) => {
        let updated: LearningProgress | undefined;
        set((state) => ({
          progressList: state.progressList.map((p) => {
            if (p.id === progressId) {
              updated = { ...p, ...updates, lastStudyTime: new Date().toISOString() };
              return updated;
            }
            return p;
          }),
        }));
        return updated;
      },

      completeMaterial: (progressId, chapterId, materialId) => {
        const progress = get().getProgressById(progressId);
        if (!progress) return undefined;

        const course = useCourseStore.getState().getCourseById(progress.courseId);
        if (!course) return undefined;

        const newCompletedMaterials = progress.completedMaterials.includes(materialId)
          ? progress.completedMaterials
          : [...progress.completedMaterials, materialId];

        const chapter = course.chapters.find((ch) => ch.id === chapterId);
        const allMaterialsInChapter = chapter?.materials.map((m) => m.id) || [];
        const chapterCompleted = allMaterialsInChapter.every((id) => newCompletedMaterials.includes(id));

        let newCompletedChapters = [...progress.completedChapters];
        if (chapterCompleted && !newCompletedChapters.includes(chapterId)) {
          newCompletedChapters.push(chapterId);
        }

        const progressPercent = get().calculateProgressPercent(course, {
          ...progress,
          completedMaterials: newCompletedMaterials,
          completedChapters: newCompletedChapters,
        });

        return get().updateProgress(progressId, {
          completedMaterials: newCompletedMaterials,
          completedChapters: newCompletedChapters,
          progressPercent,
          status: progressPercent === 100 ? 'completed' : 'in_progress',
          totalStudyMinutes: progress.totalStudyMinutes + (chapter?.materials.find((m) => m.id === materialId)?.duration || 10),
        });
      },

      completeChapter: (progressId, chapterId) => {
        const progress = get().getProgressById(progressId);
        if (!progress) return undefined;

        const course = useCourseStore.getState().getCourseById(progress.courseId);
        if (!course) return undefined;

        const chapter = course.chapters.find((ch) => ch.id === chapterId);
        if (!chapter) return undefined;

        const allMaterialIds = chapter.materials.map((m) => m.id);
        const newCompletedMaterials = Array.from(new Set([...progress.completedMaterials, ...allMaterialIds]));

        const newCompletedChapters = progress.completedChapters.includes(chapterId)
          ? progress.completedChapters
          : [...progress.completedChapters, chapterId];

        const progressPercent = get().calculateProgressPercent(course, {
          ...progress,
          completedMaterials: newCompletedMaterials,
          completedChapters: newCompletedChapters,
        });

        return get().updateProgress(progressId, {
          completedMaterials: newCompletedMaterials,
          completedChapters: newCompletedChapters,
          progressPercent,
          status: progressPercent === 100 ? 'completed' : 'in_progress',
        });
      },

      startExam: (courseId) => {
        const userId = useAuthStore.getState().user?.id;
        if (!userId) return false;

        const course = useCourseStore.getState().getCourseById(courseId);
        if (!course) return false;

        if (!get().canRetakeExam(userId, courseId)) return false;

        set({
          activeExam: {
            courseId,
            quizId: course.quiz.id,
            startedAt: new Date().toISOString(),
            answers: new Map(),
          },
        });

        return true;
      },

      setAnswer: (questionId, answer) => {
        set((state) => {
          if (!state.activeExam) return state;
          const newAnswers = new Map(state.activeExam.answers);
          newAnswers.set(questionId, answer);
          return {
            activeExam: {
              ...state.activeExam,
              answers: newAnswers,
            },
          };
        });
      },

      submitExam: (courseId) => {
        const { activeExam, examAttempts } = get();
        const userId = useAuthStore.getState().user?.id;
        if (!activeExam || !userId || activeExam.courseId !== courseId) return null;

        const course = useCourseStore.getState().getCourseById(courseId);
        if (!course) return null;

        const quiz = course.quiz;
        const userAnswers: UserAnswer[] = [];
        let totalScore = 0;
        const wrongAnswers: ExamResult['wrongAnswers'] = [];

        quiz.questions.forEach((question) => {
          const userAnswer = activeExam.answers.get(question.id);
          const isCorrect = userAnswer !== undefined && checkAnswerCorrect(question, userAnswer);
          const score = isCorrect ? question.score : 0;
          totalScore += score;

          userAnswers.push({
            questionId: question.id,
            answer: userAnswer || (question.type === 'multiple' ? [] : ''),
            isCorrect,
            score,
          });

          if (!isCorrect) {
            wrongAnswers.push({
              question,
              userAnswer: userAnswer || (question.type === 'multiple' ? [] : ''),
              correctAnswer: question.correctAnswer,
            });
          }
        });

        const attemptNumber = examAttempts.filter((a) => a.userId === userId && a.courseId === courseId).length + 1;
        const isPassed = totalScore >= quiz.passScore;
        const startedAt = new Date(activeExam.startedAt);
        const submittedAt = new Date();

        const attempt: ExamAttempt = {
          id: generateId('exam'),
          userId,
          courseId,
          quizId: quiz.id,
          attemptNumber,
          answers: userAnswers,
          score: totalScore,
          totalScore: quiz.totalScore,
          isPassed,
          startedAt: startedAt.toISOString(),
          submittedAt: submittedAt.toISOString(),
          durationSeconds: Math.floor((submittedAt.getTime() - startedAt.getTime()) / 1000),
        };

        set((state) => ({
          examAttempts: [...state.examAttempts, attempt],
          activeExam: null,
        }));

        const progress = get().getProgress(userId, courseId);
        if (progress && isPassed) {
          get().completeCourse(progress.id);
        }

        return {
          attempt,
          correctCount: quiz.questions.length - wrongAnswers.length,
          wrongAnswers,
        };
      },

      getExamAttempts: (userId, courseId) => {
        return get().examAttempts.filter((a) => a.userId === userId && a.courseId === courseId);
      },

      getLatestAttempt: (userId, courseId) => {
        const attempts = get().getExamAttempts(userId, courseId);
        return attempts.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())[0];
      },

      canRetakeExam: (userId, courseId) => {
        const course = useCourseStore.getState().getCourseById(courseId);
        if (!course) return false;

        const quiz = course.quiz;
        if (!quiz.allowRetake) {
          const attempts = get().getExamAttempts(userId, courseId);
          return attempts.length === 0;
        }

        const attempts = get().getExamAttempts(userId, courseId);
        if (attempts.length < quiz.maxRetakes) return true;

        const latestPassed = attempts.find((a) => a.isPassed);
        return !latestPassed;
      },

      calculateProgressPercent: (course, progress) => {
        const allMaterials: Material[] = [];
        course.chapters.forEach((ch) => allMaterials.push(...ch.materials));

        if (allMaterials.length === 0) return 0;

        const completedCount = progress.completedMaterials.filter((mid) =>
          allMaterials.some((m) => m.id === mid)
        ).length;

        return Math.round((completedCount / allMaterials.length) * 100);
      },

      checkCourseCompletionEligibility: (progressId) => {
        const progress = get().getProgressById(progressId);
        if (!progress) return false;
        if (progress.progressPercent < 100) return false;

        const course = useCourseStore.getState().getCourseById(progress.courseId);
        if (!course) return false;

        const userId = progress.userId;
        const latestAttempt = get().getLatestAttempt(userId, progress.courseId);

        if (course.passScore > 0) {
          return latestAttempt?.isPassed || false;
        }

        return true;
      },

      completeCourse: (progressId) => {
        const progress = get().getProgressById(progressId);
        if (!progress) return undefined;

        return get().updateProgress(progressId, {
          status: 'completed',
          progressPercent: 100,
          completedAt: new Date().toISOString(),
        });
      },

      getOverdueProgress: () => {
        const now = new Date();
        return get().progressList.filter((p) => {
          if (p.status === 'completed') return false;
          if (!p.deadline) return false;
          return new Date(p.deadline) < now;
        });
      },

      getProgressByDepartment: (departmentId) => {
        const usersInDept = useAuthStore.getState().user
          ? []
          : [];
        return get().progressList;
      },
    }),
    {
      name: 'training-learning-storage',
      partialize: (state) => ({
        progressList: state.progressList,
        examAttempts: state.examAttempts,
      }),
    }
  )
);
