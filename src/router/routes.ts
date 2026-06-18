import type { UserRole } from '@/types/user';

export interface RouteConfig {
  path: string;
  title: string;
  roles: UserRole[];
  placeholder?: boolean;
}

const routes: RouteConfig[] = [
  {
    path: '/login',
    title: '登录',
    roles: ['admin', 'manager', 'employee', 'executive'],
    placeholder: false,
  },
  {
    path: '/',
    title: '管理仪表盘',
    roles: ['admin', 'manager', 'executive'],
  },
  {
    path: '/dashboard',
    title: '员工工作台',
    roles: ['employee'],
  },
  {
    path: '/courses',
    title: '课程列表',
    roles: ['admin', 'manager'],
  },
  {
    path: '/courses/create',
    title: '创建课程',
    roles: ['admin', 'manager'],
  },
  {
    path: '/courses/:id/edit',
    title: '编辑课程',
    roles: ['admin', 'manager'],
  },
  {
    path: '/courses/:id',
    title: '课程详情',
    roles: ['admin', 'manager', 'employee', 'executive'],
  },
  {
    path: '/learning',
    title: '学习中心',
    roles: ['employee'],
  },
  {
    path: '/learning/:courseId',
    title: '课程学习',
    roles: ['employee'],
  },
  {
    path: '/learning/:courseId/exam',
    title: '在线考试',
    roles: ['employee'],
  },
  {
    path: '/learning/:courseId/exam/result',
    title: '考试结果',
    roles: ['employee'],
  },
  {
    path: '/certificates',
    title: '证书中心',
    roles: ['admin', 'manager', 'employee', 'executive'],
  },
  {
    path: '/certificates/:id',
    title: '证书详情',
    roles: ['admin', 'manager', 'employee', 'executive'],
  },
  {
    path: '/profile/archive',
    title: '认证档案',
    roles: ['employee'],
  },
  {
    path: '/employees',
    title: '员工管理',
    roles: ['admin'],
  },
  {
    path: '/reports',
    title: '统计报表',
    roles: ['admin', 'executive'],
  },
  {
    path: '/reports/department',
    title: '部门报表',
    roles: ['admin', 'executive'],
  },
  {
    path: '/reminders',
    title: '催学管理',
    roles: ['admin', 'manager'],
  },
  {
    path: '/notifications',
    title: '消息中心',
    roles: ['admin', 'manager', 'employee', 'executive'],
  },
  {
    path: '/settings',
    title: '系统设置',
    roles: ['admin'],
  },
];

export default routes;
