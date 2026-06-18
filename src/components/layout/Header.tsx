import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Bell,
  ChevronDown,
  LogOut,
  UserCircle,
  Home,
  BookOpen,
  Users,
  BarChart3,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { ROLE_LABELS } from '@/types/user';

const breadcrumbIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  dashboard: Home,
  courses: BookOpen,
  employees: Users,
  reports: BarChart3,
  settings: Settings,
};

export default function Header() {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  if (!user) return null;

  const pathSegments = location.pathname.split('/').filter(Boolean);
  const unreadCount = 5;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
      <div className="h-full px-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <Link to="/" className="text-gray-500 hover:text-navy-800 transition-colors">
            首页
          </Link>
          {pathSegments.map((seg, idx) => {
            const Icon = breadcrumbIcons[seg];
            const labelMap: Record<string, string> = {
              dashboard: '员工工作台',
              courses: '课程管理',
              'courses/create': '创建课程',
              learning: '学习中心',
              certificates: '证书中心',
              'profile/archive': '认证档案',
              employees: '员工管理',
              reports: '统计报表',
              'reports/department': '部门报表',
              reminders: '催学管理',
              notifications: '消息中心',
              settings: '系统设置',
            };
            const label = labelMap[pathSegments.slice(0, idx + 1).join('/')] || seg;
            const isLast = idx === pathSegments.length - 1;
            return (
              <span key={seg} className="flex items-center gap-2">
                <ChevronDown className="w-3 h-3 text-gray-400 -rotate-90" />
                <span className={cn(
                  'flex items-center gap-1.5',
                  isLast ? 'text-navy-800 font-medium' : 'text-gray-500'
                )}>
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  {label}
                </span>
              </span>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索..."
              className="w-64 h-9 pl-10 pr-4 rounded-lg bg-gray-50 border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy-800/20 focus:border-navy-800 transition-all"
            />
          </div>

          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={cn(
                'relative w-9 h-9 rounded-lg flex items-center justify-center transition-colors',
                showNotifications ? 'bg-navy-800/10 text-navy-800' : 'text-gray-600 hover:bg-gray-100'
              )}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center leading-none">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                  <h4 className="font-semibold text-gray-900">通知消息</h4>
                  <span className="text-xs text-navy-800 cursor-pointer hover:underline">全部已读</span>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="px-4 py-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors">
                      <p className="text-sm font-medium text-gray-900">课程即将到期提醒</p>
                      <p className="text-xs text-gray-500 mt-0.5">您的课程《安全合规培训》还有 3 天到期</p>
                      <p className="text-xs text-gray-400 mt-1.5">{i} 小时前</p>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 border-t border-gray-100 text-center">
                  <Link to="/notifications" className="text-sm text-navy-800 hover:underline font-medium">
                    查看全部消息
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-navy-600 to-navy-800 flex items-center justify-center text-white text-sm font-bold shadow-sm">
                {user.name.charAt(0)}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500">{ROLE_LABELS[user.role]}</p>
              </div>
              <ChevronDown className={cn('w-4 h-4 text-gray-400 transition-transform', showDropdown && 'rotate-180')} />
            </button>

            {showDropdown && (
              <div className="absolute right-0 top-12 w-56 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50">
                <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                  <p className="font-medium text-gray-900">{user.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{user.email}</p>
                  <span className="inline-block mt-2 px-2 py-0.5 rounded-full bg-navy-800/10 text-navy-800 text-xs font-medium">
                    {ROLE_LABELS[user.role]}
                  </span>
                </div>
                <div className="py-1.5">
                  <Link
                    to="/profile/archive"
                    className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-navy-800 transition-colors"
                  >
                    <UserCircle className="w-4 h-4" />
                    查看档案
                  </Link>
                </div>
                <div className="border-t border-gray-100 py-1.5">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    退出登录
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
