import { createBrowserRouter, Navigate } from 'react-router-dom';
import routesConfig from './routes';
import AppLayout from '@/components/layout/AppLayout';
import LoginPage from '@/pages/auth/LoginPage';
import AdminDashboard from '@/pages/dashboard/AdminDashboard';
import EmployeeDashboard from '@/pages/dashboard/EmployeeDashboard';
import CourseList from '@/pages/courses/CourseList';
import CourseCreate from '@/pages/courses/CourseCreate';
import CourseEdit from '@/pages/courses/CourseEdit';
import CourseDetail from '@/pages/courses/CourseDetail';
import CertificateList from '@/pages/certificates/CertificateList';
import CertificateDetail from '@/pages/certificates/CertificateDetail';
import ArchivePage from '@/pages/profile/ArchivePage';
import LearningCenter from '@/pages/learning/LearningCenter';
import CourseLearning from '@/pages/learning/CourseLearning';
import ExamPage from '@/pages/learning/ExamPage';
import ExamResult from '@/pages/learning/ExamResult';
import ReportsOverview from '@/pages/reports/ReportsOverview';
import DepartmentReports from '@/pages/reports/DepartmentReports';
import ReminderManagement from '@/pages/reminders/ReminderManagement';
import NotificationCenter from '@/pages/notifications/NotificationCenter';
import EmployeeList from '@/pages/employees/EmployeeList';
import SettingsPage from '@/pages/settings/SettingsPage';
import { useAuthStore } from '@/stores/authStore';
import type { UserRole } from '@/types/user';

function Placeholder({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-center h-64 bg-white rounded-xl border border-gray-200">
      <div className="text-center">
        <p className="text-lg font-semibold text-gray-800">{title}</p>
        <p className="text-sm text-gray-500 mt-1">页面开发中...</p>
      </div>
    </div>
  );
}

const pageComponents: Record<string, React.ComponentType> = {
  '/': AdminDashboard,
  '/dashboard': EmployeeDashboard,
  '/courses': CourseList,
  '/courses/create': CourseCreate,
  '/courses/:id/edit': CourseEdit,
  '/courses/:id': CourseDetail,
  '/certificates': CertificateList,
  '/certificates/:id': CertificateDetail,
  '/profile/archive': ArchivePage,
  '/learning': LearningCenter,
  '/learning/:courseId': CourseLearning,
  '/learning/:courseId/exam': ExamPage,
  '/learning/:courseId/exam/result': ExamResult,
  '/reports': ReportsOverview,
  '/reports/department': DepartmentReports,
  '/reminders': ReminderManagement,
  '/notifications': NotificationCenter,
  '/employees': EmployeeList,
  '/settings': SettingsPage,
};

function RoleGuard({
  children,
  roles,
}: {
  children: React.ReactNode;
  roles: UserRole[];
}) {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) {
    const defaultPath = user.role === 'employee' ? '/dashboard' : '/';
    return <Navigate to={defaultPath} replace />;
  }
  return <>{children}</>;
}

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <AppLayout />,
    children: routesConfig
      .filter((r) => r.path !== '/login')
      .map((route) => {
        const PageComponent = pageComponents[route.path];
        const element = PageComponent ? <PageComponent /> : <Placeholder title={route.title} />;
        return {
          path: route.path === '/' ? '' : route.path,
          element: <RoleGuard roles={route.roles}>{element}</RoleGuard>,
        };
      }),
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

export default router;
