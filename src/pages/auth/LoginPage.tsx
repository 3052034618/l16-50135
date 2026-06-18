import { useState, FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  ShieldCheck,
  Target,
  TrendingUp,
  User,
  Lock,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { ROLE_LABELS, type UserRole } from '@/types/user';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((s) => s.login);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [role, setRole] = useState<UserRole>('admin');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated && user) {
    const redirectTo = (location.state as { from?: string })?.from
      || (user.role === 'employee' ? '/dashboard' : '/');
    if (redirectTo !== location.pathname) {
      navigate(redirectTo, { replace: true });
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('请输入用户名');
      return;
    }
    if (!password.trim()) {
      setError('请输入密码');
      return;
    }

    setLoading(true);
    try {
      await login(username.trim(), password, role);
      const redirectTo = role === 'employee' ? '/dashboard' : '/';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: ShieldCheck,
      title: '合规培训',
      desc: '全流程合规培训认证体系，满足监管要求',
    },
    {
      icon: Target,
      title: '精准学习',
      desc: '岗位匹配个性化学习路径，高效提升能力',
    },
    {
      icon: TrendingUp,
      title: '数据驱动',
      desc: '多维数据分析报表，实时追踪学习效果',
    },
  ];

  return (
    <div className="min-h-screen flex bg-white">
      <div className="w-[55%] relative hidden lg:flex flex-col justify-between bg-gradient-to-br from-navy-800 via-navy-700 to-navy-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-blue-400 blur-3xl" />
          <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] rounded-full bg-blue-500 blur-3xl" />
        </div>

        <div className="relative z-10 p-12">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center border border-white/20">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-wide">企业培训与认证管理平台</h1>
              <p className="text-sm text-white/70">Enterprise Training & Certification System</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 px-12 pb-8">
          <div className="mb-10 max-w-lg">
            <h2 className="text-4xl font-bold leading-tight mb-4">
              赋能员工成长<br />
              <span className="text-blue-300">驱动企业发展</span>
            </h2>
            <p className="text-lg text-white/75 leading-relaxed">
              一站式企业培训学习平台，提供完整的培训课程、在线考试、证书认证等全流程服务
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 max-w-xl">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="flex items-start gap-4 p-4 rounded-2xl bg-white/8 backdrop-blur-sm border border-white/10 hover:bg-white/12 transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-6 h-6 text-blue-200" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{f.title}</h3>
                    <p className="text-sm text-white/70 mt-1">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 px-12 py-5 border-t border-white/10">
          <p className="text-sm text-white/50">
            © 2026 企业培训与认证管理平台. All rights reserved.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:hidden">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center mx-auto mb-4 shadow-lg">
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">企业培训与认证平台</h1>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">欢迎回来</h2>
            <p className="text-gray-500">请登录您的账号以继续使用平台</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">登录角色</label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-between hover:border-navy-800/30 transition-colors"
                >
                  <span className="font-medium text-gray-900">{ROLE_LABELS[role]}</span>
                  <ChevronDown className={cn('w-4 h-4 text-gray-500 transition-transform', showRoleDropdown && 'rotate-180')} />
                </button>
                {showRoleDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-gray-200 shadow-lg z-20 overflow-hidden py-1">
                    {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          setRole(r);
                          setShowRoleDropdown(false);
                        }}
                        className={cn(
                          'w-full px-4 py-2.5 text-left text-sm hover:bg-navy-800/5 transition-colors',
                          role === r ? 'bg-navy-800/5 text-navy-800 font-medium' : 'text-gray-700'
                        )}
                      >
                        {ROLE_LABELS[r]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">用户名</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入用户名"
                  className="w-full h-11 pl-11 pr-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-navy-800/20 focus:border-navy-800 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">密码</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full h-11 pl-11 pr-11 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-navy-800/20 focus:border-navy-800 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-navy-800 focus:ring-navy-800"
                />
                <span className="text-sm text-gray-600">记住密码</span>
              </label>
              <a href="#" className="text-sm text-navy-800 hover:text-navy-700 font-medium transition-colors">
                忘记密码？
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-navy-800 to-navy-600 text-white font-semibold text-base shadow-lg shadow-navy-800/25 hover:shadow-navy-800/40 hover:from-navy-700 hover:to-navy-500 active:scale-[0.99] transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  登录中...
                </>
              ) : (
                '登录'
              )}
            </button>

            <div className="pt-2 text-center">
              <p className="text-xs text-gray-400">
                测试账号: admin / manager / employee / executive，密码任意填写
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
