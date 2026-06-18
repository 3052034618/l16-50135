export interface DepartmentStats {
  departmentId: string;
  departmentName: string;
  totalEmployees: number;
  assignedCourses: number;
  completedCourses: number;
  inProgressCourses: number;
  overdueCourses: number;
  completionRate: number;
  passRate: number;
  avgScore: number;
}

export interface CourseStats {
  courseId: string;
  courseTitle: string;
  totalAssigned: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  overdue: number;
  avgScore: number;
  passRate: number;
}

export interface MonthlyTrend {
  month: string;
  newCourses: number;
  completions: number;
  examsTaken: number;
  certificatesIssued: number;
}

export interface KpiData {
  totalEmployees: number;
  totalCourses: number;
  totalCertificates: number;
  activeLearners: number;
  avgCompletionRate: number;
  avgPassRate: number;
  overdueCount: number;
  pendingReviews: number;
}

export interface DashboardStats {
  totalEmployees: number;
  totalCourses: number;
  activeCourses: number;
  totalCertificates: number;
  avgCompletionRate: number;
  avgPassRate: number;
  overdueCount: number;
  thisMonthCompletions: number;
}

export interface EmployeeStats {
  userId: string;
  userName: string;
  departmentName: string;
  assignedCourses: number;
  completedCourses: number;
  inProgressCourses: number;
  overdueCourses: number;
  totalStudyMinutes: number;
  certificates: number;
  avgScore: number;
}
