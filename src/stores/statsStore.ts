import { create } from 'zustand';
import type { DepartmentStats, CourseStats, MonthlyTrend, KpiData } from '@/types';
import { departments } from '@/mocks/departments';
import { users } from '@/mocks/users';
import { useCourseStore } from './courseStore';
import { useLearningStore } from './learningStore';
import { useCertificateStore } from './certificateStore';

interface StatsStore {
  getKpiData: () => KpiData;
  getDepartmentStats: () => DepartmentStats[];
  getCourseStats: () => CourseStats[];
  getMonthlyTrend: (months?: number) => MonthlyTrend[];
  getDepartmentCompletionRate: (departmentId: string) => number;
  getOverallPassRate: () => number;
  getActiveLearnerCount: () => number;
}

export const useStatsStore = create<StatsStore>()(() => ({
  getKpiData: () => {
    const allProgress = useLearningStore.getState().progressList;
    const allCourses = useCourseStore.getState().courses;
    const allCertificates = useCertificateStore.getState().certificates;
    const allUsers = users.filter((u) => u.status === 'active');

    const completedCount = allProgress.filter((p) => p.status === 'completed').length;
    const totalAssigned = allProgress.length;
    const avgCompletionRate = totalAssigned > 0 ? Math.round((completedCount / totalAssigned) * 100) : 0;

    const allAttempts = useLearningStore.getState().examAttempts;
    const passedAttempts = allAttempts.filter((a) => a.isPassed).length;
    const avgPassRate = allAttempts.length > 0 ? Math.round((passedAttempts / allAttempts.length) * 100) : 0;

    const now = new Date();
    const overdueCount = allProgress.filter((p) => {
      if (p.status === 'completed') return false;
      if (!p.deadline) return false;
      return new Date(p.deadline) < now;
    }).length;

    const activeLearners = new Set(
      allProgress
        .filter((p) => p.status === 'in_progress')
        .map((p) => p.userId)
    ).size;

    return {
      totalEmployees: allUsers.length,
      totalCourses: allCourses.filter((c) => c.status === 'published').length,
      totalCertificates: allCertificates.filter((c) => !c.isExpired).length,
      activeLearners,
      avgCompletionRate,
      avgPassRate,
      overdueCount,
      pendingReviews: overdueCount,
    };
  },

  getDepartmentStats: () => {
    const allProgress = useLearningStore.getState().progressList;
    const allCertificates = useCertificateStore.getState().certificates;
    const allAttempts = useLearningStore.getState().examAttempts;

    return departments.map((dept) => {
      const deptUsers = users.filter((u) => u.departmentId === dept.id);
      const deptUserIds = deptUsers.map((u) => u.id);

      const deptProgress = allProgress.filter((p) => deptUserIds.includes(p.userId));
      const deptAttempts = allAttempts.filter((a) => deptUserIds.includes(a.userId));

      const assignedCourses = deptProgress.length;
      const completedCourses = deptProgress.filter((p) => p.status === 'completed').length;
      const inProgressCourses = deptProgress.filter((p) => p.status === 'in_progress').length;

      const now = new Date();
      const overdueCourses = deptProgress.filter((p) => {
        if (p.status === 'completed') return false;
        if (!p.deadline) return false;
        return new Date(p.deadline) < now;
      }).length;

      const completionRate = assignedCourses > 0
        ? Math.round((completedCourses / assignedCourses) * 100)
        : 0;

      const passedAttempts = deptAttempts.filter((a) => a.isPassed).length;
      const passRate = deptAttempts.length > 0
        ? Math.round((passedAttempts / deptAttempts.length) * 100)
        : 0;

      const deptCerts = allCertificates.filter((c) => deptUserIds.includes(c.userId));
      const avgScore = deptCerts.length > 0
        ? Math.round(deptCerts.reduce((sum, c) => sum + c.score, 0) / deptCerts.length)
        : 0;

      return {
        departmentId: dept.id,
        departmentName: dept.name,
        totalEmployees: deptUsers.length,
        assignedCourses,
        completedCourses,
        inProgressCourses,
        overdueCourses,
        completionRate,
        passRate,
        avgScore,
      };
    });
  },

  getCourseStats: () => {
    const allCourses = useCourseStore.getState().courses;
    const allProgress = useLearningStore.getState().progressList;
    const allAttempts = useLearningStore.getState().examAttempts;
    const allCertificates = useCertificateStore.getState().certificates;

    return allCourses
      .filter((c) => c.status === 'published')
      .map((course) => {
        const courseProgress = allProgress.filter((p) => p.courseId === course.id);
        const courseAttempts = allAttempts.filter((a) => a.courseId === course.id);
        const courseCerts = allCertificates.filter((c) => c.courseId === course.id);

        const totalAssigned = courseProgress.length;
        const completed = courseProgress.filter((p) => p.status === 'completed').length;
        const inProgress = courseProgress.filter((p) => p.status === 'in_progress').length;
        const notStarted = courseProgress.filter((p) => p.status === 'not_started').length;

        const now = new Date();
        const overdue = courseProgress.filter((p) => {
          if (p.status === 'completed') return false;
          if (!p.deadline) return false;
          return new Date(p.deadline) < now;
        }).length;

        const avgScore = courseCerts.length > 0
          ? Math.round(courseCerts.reduce((sum, c) => sum + c.score, 0) / courseCerts.length)
          : 0;

        const passedAttempts = courseAttempts.filter((a) => a.isPassed).length;
        const passRate = courseAttempts.length > 0
          ? Math.round((passedAttempts / courseAttempts.length) * 100)
          : 0;

        return {
          courseId: course.id,
          courseTitle: course.title,
          totalAssigned,
          completed,
          inProgress,
          notStarted,
          overdue,
          avgScore,
          passRate,
        };
      });
  },

  getMonthlyTrend: (months = 6) => {
    const trends: MonthlyTrend[] = [];
    const now = new Date();
    const allCourses = useCourseStore.getState().courses;
    const allProgress = useLearningStore.getState().progressList;
    const allAttempts = useLearningStore.getState().examAttempts;
    const allCertificates = useCertificateStore.getState().certificates;

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setMonth(date.getMonth() - i);
      const year = date.getFullYear();
      const month = date.getMonth();
      const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;

      const nextMonth = new Date(year, month + 1, 1);
      const monthStart = new Date(year, month, 1);

      const newCourses = allCourses.filter((c) => {
        const created = new Date(c.createdAt);
        return created >= monthStart && created < nextMonth;
      }).length;

      const completions = allProgress.filter((p) => {
        if (!p.completedAt) return false;
        const completed = new Date(p.completedAt);
        return completed >= monthStart && completed < nextMonth;
      }).length;

      const examsTaken = allAttempts.filter((a) => {
        const submitted = new Date(a.submittedAt);
        return submitted >= monthStart && submitted < nextMonth;
      }).length;

      const certificatesIssued = allCertificates.filter((c) => {
        const issued = new Date(c.issueDate);
        return issued >= monthStart && issued < nextMonth;
      }).length;

      trends.push({
        month: monthKey,
        newCourses,
        completions,
        examsTaken,
        certificatesIssued,
      });
    }

    return trends;
  },

  getDepartmentCompletionRate: (departmentId) => {
    const deptUserIds = users
      .filter((u) => u.departmentId === departmentId)
      .map((u) => u.id);

    const deptProgress = useLearningStore
      .getState()
      .progressList.filter((p) => deptUserIds.includes(p.userId));

    if (deptProgress.length === 0) return 0;

    const completed = deptProgress.filter((p) => p.status === 'completed').length;
    return Math.round((completed / deptProgress.length) * 100);
  },

  getOverallPassRate: () => {
    const allAttempts = useLearningStore.getState().examAttempts;
    if (allAttempts.length === 0) return 0;
    const passed = allAttempts.filter((a) => a.isPassed).length;
    return Math.round((passed / allAttempts.length) * 100);
  },

  getActiveLearnerCount: () => {
    const inProgressUsers = new Set(
      useLearningStore
        .getState()
        .progressList.filter((p) => p.status === 'in_progress')
        .map((p) => p.userId)
    );
    return inProgressUsers.size;
  },
}));
