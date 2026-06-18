import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Award,
  FileArchive,
  Users,
  BarChart3,
  PieChart,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  Search,
  Home,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { ROLE_LABELS, type UserRole } from '@/types/user';

interface MenuItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    path: '/',
    label: '管理仪表盘',
    icon: LayoutDashboard,
    roles: ['admin', 'manager', 'executive'],
  },
  {
    path: '/dashboard',
    label: '员工工作台',
    icon: Home,
    roles: ['employee'],
  },
  {
    path: '/courses',
    label: '课程管理',
    icon: BookOpen,
    roles: ['admin', 'manager'],
  },
  {
    path: '/learning',
    label: '学习中心',
    icon: GraduationCap,
    roles: ['employee'],
  },
  {
    path: '/certificates',
    label: '证书中心',
    icon: Award,
    roles: ['admin', 'manager', 'employee', 'executive'],
  },
  {
    path: '/profile/archive',
    label: '认证档案',
    icon: FileArchive,
    roles: ['employee'],
  },
  {
    path: '/employees',
    label: '员工管理',
    icon: Users,
    roles: ['admin'],
  },
  {
    path: '/reports',
    label: '统计报表',
    icon: BarChart3,
    roles: ['admin', 'executive'],
  },
  {
    path: '/reports/department',
    label: '部门报表',
    icon: PieChart,
    roles: ['admin', 'executive'],
  },
  {
    path: '/reminders',
    label: '催学管理',
    icon: Bell,
    roles: ['admin', 'manager'],
  },
  {
    path: '/notifications',
    label: '消息中心',
    icon: Search,
    roles: ['admin', 'manager', 'employee', 'executive'],
  },
  {
    path: '/settings',
    label: '系统设置',
    icon: Settings,
    roles: ['admin'],
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  if (!user) return null;

  const filteredMenus = menuItems.filter((item) => item.roles.includes(user.role));

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={cn(
        'flex flex-col h-screen bg-gradient-to-b from-navy-800 to-navy-900 text-white transition-all duration-300 sticky top-0',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      <div className="flex items-center justify-between h-16 px-4 border-b border-white/10">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-wide">培训认证平台</span>
          </div>
        )}
        {collapsed && (
          <div className="w-full flex justify-center">
            <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {filteredMenus.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group',
                active
                  ? 'bg-white/15 text-white shadow-inner'
                  : 'text-white/70 hover:text-white hover:bg-white/8'
              )}
            >
              <Icon className={cn('w-5 h-5 flex-shrink-0', active ? 'text-white' : 'text-white/80')} />
              {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
              {collapsed && (
                <div className="absolute left-20 px-2 py-1 bg-navy-700 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 border border-white/10">
                  {item.label}
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        {!collapsed ? (
          <div className="flex items-center gap-3 p-2 rounded-lg bg-white/5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-sm font-bold">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-white/60 truncate">{ROLE_LABELS[user.role]}</p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-sm font-bold">
              {user.name.charAt(0)}
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="mt-3 w-full flex items-center justify-center gap-2 py-2 rounded-lg text-white/60 hover:text-white hover:bg-white/8 transition-colors"
        >
          {collapsed ? (
            <>
              <ChevronRight className="w-4 h-4" />
              <span className="text-xs">展开</span>
            </>
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span className="text-xs">收起</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
