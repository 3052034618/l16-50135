import { useMemo } from 'react';
import {
  Target,
  CheckCircle2,
  BookOpen,
  Award,
  Play,
  Clock,
  AlertTriangle,
  FileText,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import PageContainer from '@/components/layout/PageContainer';
import KpiCard from '@/components/common/KpiCard';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Progress from '@/components/ui/Progress';
import { useLearningStore } from '@/stores/learningStore';
import { useCertificateStore } from '@/stores/certificateStore';
import { useCourseStore } from '@/stores/courseStore';
import dayjs from 'dayjs';

export default function EmployeeDashboard() {
  const myCourses = useLearningStore((s) => s.getMyCourses());
  const getCourseById = useCourseStore((s) => s.getCourseById);
  const myCertificates = useCertificateStore((s) => s.getMyCertificates());
  const checkExpiry = useCertificateStore((s) => s.checkExpiry);

  const requiredCourses = useMemo(() => {
    return myCourses.filter((p) => {
      const course = getCourseById(p.courseId);
      return course?.requirement === 'required';
    });
  }, [myCourses, getCourseById]);

  const completedCount = myCourses.filter((p) => p.status === 'completed').length;
  const inProgressCount = myCourses.filter((p) => p.status === 'in_progress').length;
  const validCertificates = myCertificates.filter((c) => !c.isExpired);

  const requiredProgress = useMemo(() => {
    if (requiredCourses.length === 0) return 0;
    const completedRequired = requiredCourses.filter(
      (p) => p.status === 'completed'
    ).length;
    return Math.round((completedRequired / requiredCourses.length) * 100);
  }, [requiredCourses]);

  const learningList = useMemo(() => {
    return [...myCourses]
      .filter((p) => p.status !== 'completed')
      .sort((a, b) => {
        if (a.status === 'in_progress' && b.status !== 'in_progress') return -1;
        if (a.status !== 'in_progress' && b.status === 'in_progress') return 1;
        return (b.progressPercent || 0) - (a.progressPercent || 0);
      })
      .slice(0, 6)
      .map((p) => {
        const course = getCourseById(p.courseId);
        const daysLeft = p.deadline ? dayjs(p.deadline).diff(dayjs(), 'day') : undefined;
        const isOverdue = daysLeft !== undefined && daysLeft < 0;
        return {
          id: p.id,
          courseId: p.courseId,
          title: course?.title || '未知课程',
          status: p.status,
          progress: p.progressPercent || 0,
          deadline: p.deadline,
          daysLeft,
          isOverdue,
          type: course?.type || 'skill',
          requirement: course?.requirement || 'optional',
          lastStudyTime: p.lastStudyTime,
          totalMinutes: p.totalStudyMinutes,
        };
      });
  }, [myCourses, getCourseById]);

  const expiryInfo = useMemo(() => checkExpiry(30), [checkExpiry]);

  const upcomingReminders = useMemo(() => {
    const reminders: {
      id: string;
      type: 'deadline' | 'expiry';
      title: string;
      date: string;
      days: number;
      isExpired: boolean;
    }[] = [];

    myCourses.forEach((p) => {
      if (p.status === 'completed' || !p.deadline) return;
      const days = dayjs(p.deadline).diff(dayjs(), 'day');
      if (days <= 14) {
        const course = getCourseById(p.courseId);
        reminders.push({
          id: `deadline-${p.id}`,
          type: 'deadline',
          title: course?.title || '未知课程',
          date: p.deadline,
          days,
          isExpired: days < 0,
        });
      }
    });

    expiryInfo.expiring.forEach((c) => {
      const days = dayjs(c.validUntil).diff(dayjs(), 'day');
      reminders.push({
        id: `expiry-${c.id}`,
        type: 'expiry',
        title: `${c.courseTitle} 证书即将到期`,
        date: c.validUntil,
        days,
        isExpired: false,
      });
    });

    expiryInfo.expired.forEach((c) => {
      reminders.push({
        id: `expired-${c.id}`,
        type: 'expiry',
        title: `${c.courseTitle} 证书已过期`,
        date: c.validUntil,
        days: -1,
        isExpired: true,
      });
    });

    return reminders.sort((a, b) => a.days - b.days).slice(0, 5);
  }, [myCourses, getCourseById, expiryInfo]);

  const recentCertificates = useMemo(() => {
    return validCertificates.slice(0, 4).map((c) => ({
      id: c.id,
      certificateNo: c.certificateNo,
      courseTitle: c.courseTitle,
      issueDate: c.issueDate,
      validUntil: c.validUntil,
      score: c.score,
      isExpiringSoon: dayjs(c.validUntil).diff(dayjs(), 'day') <= 90,
    }));
  }, [validCertificates]);

  const formatMinutes = (minutes: number) => {
    if (minutes < 60) return `${minutes}分钟`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}小时${mins}分` : `${hours}小时`;
  };

  return (
    <PageContainer
      title="我的工作台"
      description="查看您的学习进度、证书和提醒事项"
    >
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <KpiCard
            icon={Target}
            title="必修进度"
            value={`${requiredProgress}%`}
            trend={15}
            trendUp
            colorVariant="primary"
          />
          <KpiCard
            icon={CheckCircle2}
            title="已完成课程"
            value={completedCount}
            trend={3}
            trendUp
            colorVariant="success"
          />
          <KpiCard
            icon={BookOpen}
            title="在学课程"
            value={inProgressCount}
            colorVariant="info"
          />
          <KpiCard
            icon={Award}
            title="我的证书"
            value={validCertificates.length}
            colorVariant="warning"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary-600" />
                    我的学习进度
                  </CardTitle>
                  <Link to="/learning">
                    <Button variant="ghost" size="sm" rightIcon={<ExternalLink className="w-4 h-4" />}>
                      查看全部
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {learningList.length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                      <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-40" />
                      <p>所有课程已完成，太棒了！</p>
                    </div>
                  ) : (
                    learningList.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all"
                      >
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="font-semibold text-gray-800 truncate">
                                {item.title}
                              </h4>
                              <Badge
                                variant={item.requirement === 'required' ? 'primary' : 'default'}
                                size="sm"
                              >
                                {item.requirement === 'required' ? '必修' : '选修'}
                              </Badge>
                              {item.status === 'in_progress' ? (
                                <Badge variant="info" size="sm">
                                  学习中
                                </Badge>
                              ) : (
                                <Badge variant="warning" size="sm">
                                  未开始
                                </Badge>
                              )}
                              {item.isOverdue && (
                                <Badge variant="danger" size="sm" dot>
                                  已逾期
                                </Badge>
                              )}
                            </div>
                            <div className="mt-1.5 flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                              {item.lastStudyTime && (
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5" />
                                  上次学习 {dayjs(item.lastStudyTime).fromNow()}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <Play className="w-3.5 h-3.5" />
                                已学习 {formatMinutes(item.totalMinutes)}
                              </span>
                              {item.deadline && (
                                <span
                                  className={`flex items-center gap-1 font-medium ${
                                    item.isOverdue
                                      ? 'text-danger-600'
                                      : item.daysLeft !== undefined && item.daysLeft <= 7
                                      ? 'text-warning-600'
                                      : 'text-gray-500'
                                  }`}
                                >
                                  <Calendar className="w-3.5 h-3.5" />
                                  {item.isOverdue
                                    ? `已逾期${-item.daysLeft!}天`
                                    : `剩余${item.daysLeft}天`}
                                </span>
                              )}
                            </div>
                          </div>
                          <Link to={`/learning/${item.courseId}`}>
                            <Button
                              size="sm"
                              variant={item.status === 'in_progress' ? 'primary' : 'secondary'}
                              leftIcon={<Play className="w-4 h-4" />}
                            >
                              {item.status === 'in_progress' ? '继续' : '开始'}
                            </Button>
                          </Link>
                        </div>
                        <Progress
                          value={item.progress}
                          variant={
                            item.isOverdue
                              ? 'danger'
                              : item.progress >= 70
                              ? 'success'
                              : item.progress >= 30
                              ? 'primary'
                              : 'warning'
                          }
                        />
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-5">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-warning-500" />
                    即将到期提醒
                  </CardTitle>
                  {upcomingReminders.length > 0 && (
                    <Badge variant="warning" size="sm">
                      {upcomingReminders.length}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {upcomingReminders.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <Calendar className="w-10 h-10 mx-auto mb-2 opacity-40" />
                      <p className="text-sm">暂无到期提醒</p>
                    </div>
                  ) : (
                    upcomingReminders.map((reminder) => (
                      <div
                        key={reminder.id}
                        className={`p-3 rounded-xl border transition-all ${
                          reminder.isExpired
                            ? 'border-danger-200 bg-danger-50/50'
                            : reminder.type === 'deadline'
                            ? 'border-warning-200 bg-warning-50/50'
                            : 'border-info-200 bg-info-50/50'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              reminder.isExpired
                                ? 'bg-danger-100 text-danger-600'
                                : reminder.type === 'deadline'
                                ? 'bg-warning-100 text-warning-600'
                                : 'bg-info-100 text-info-600'
                            }`}
                          >
                            {reminder.type === 'deadline' ? (
                              <Clock className="w-4 h-4" />
                            ) : (
                              <Award className="w-4 h-4" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-800 line-clamp-2">
                              {reminder.title}
                            </p>
                            <div className="mt-1 flex items-center gap-2">
                              <span className="text-xs text-gray-500">
                                {dayjs(reminder.date).format('YYYY-MM-DD')}
                              </span>
                              <Badge
                                variant={
                                  reminder.isExpired
                                    ? 'danger'
                                    : reminder.days <= 7
                                    ? 'warning'
                                    : 'info'
                                }
                                size="sm"
                              >
                                {reminder.isExpired
                                  ? '已过期'
                                  : reminder.days === 0
                                  ? '今天'
                                  : reminder.days < 0
                                  ? `已逾期${-reminder.days}天`
                                  : `${reminder.days}天后`}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Award className="w-5 h-5 text-primary-600" />
                    最近证书
                  </CardTitle>
                  <Link to="/certificates">
                    <Button variant="ghost" size="sm" rightIcon={<ExternalLink className="w-4 h-4" />}>
                      全部
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentCertificates.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <FileText className="w-10 h-10 mx-auto mb-2 opacity-40" />
                      <p className="text-sm">暂无证书</p>
                    </div>
                  ) : (
                    recentCertificates.map((cert) => (
                      <div
                        key={cert.id}
                        className="p-3 rounded-xl border border-gray-100 hover:border-primary-200 transition-all"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shrink-0">
                            <Award className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-semibold text-gray-800 truncate">
                                {cert.courseTitle}
                              </p>
                              <Badge variant="success" size="sm">
                                {cert.score}分
                              </Badge>
                            </div>
                            <div className="mt-1 flex items-center gap-2 flex-wrap">
                              <span className="text-xs text-gray-500">
                                {dayjs(cert.issueDate).format('YYYY-MM-DD')} 颁发
                              </span>
                              {cert.isExpiringSoon && (
                                <Badge variant="warning" size="sm" dot>
                                  即将到期
                                </Badge>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-gray-400 truncate">
                              有效期至 {dayjs(cert.validUntil).format('YYYY-MM-DD')}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
