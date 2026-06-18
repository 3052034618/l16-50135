import { useMemo } from 'react';
import {
  BookOpen,
  Users,
  CheckCircle2,
  Award,
  AlertTriangle,
  Clock,
  Bell,
  Send,
  FileText,
  Calendar,
} from 'lucide-react';
import PageContainer from '@/components/layout/PageContainer';
import KpiCard from '@/components/common/KpiCard';
import BarChart from '@/components/charts/BarChart';
import LineChart from '@/components/charts/LineChart';
import PieChart from '@/components/charts/PieChart';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { useStatsStore } from '@/stores/statsStore';
import { useLearningStore } from '@/stores/learningStore';
import { useCourseStore } from '@/stores/courseStore';
import { users } from '@/mocks/users';
import { courses } from '@/mocks/courses';
import { departments } from '@/mocks/departments';
import dayjs from 'dayjs';

export default function AdminDashboard() {
  const kpiData = useStatsStore((s) => s.getKpiData());
  const departmentStats = useStatsStore((s) => s.getDepartmentStats());
  const monthlyTrend = useStatsStore((s) => s.getMonthlyTrend(6));
  const getCourseById = useCourseStore((s) => s.getCourseById);

  const overdueProgress = useLearningStore((s) => s.getOverdueProgress());
  const allProgress = useLearningStore((s) => s.progressList);

  const barChartData = useMemo(
    () =>
      departmentStats.map((d) => ({
        name: d.departmentName,
        完成率: d.completionRate,
        通过率: d.passRate,
      })),
    [departmentStats]
  );

  const lineChartData = useMemo(
    () =>
      monthlyTrend.map((m) => ({
        month: m.month.split('-')[1] + '月',
        新增课程: m.newCourses,
        完成数: m.completions,
        证书数: m.certificatesIssued,
      })),
    [monthlyTrend]
  );

  const passRate = useStatsStore((s) => s.getOverallPassRate());
  const pieChartData = useMemo(() => {
    const totalAttempts = useLearningStore.getState().examAttempts;
    const passed = totalAttempts.filter((a) => a.isPassed).length;
    const failed = totalAttempts.length - passed;
    return [
      { name: '通过', value: passed, dataKey: 'pass' },
      { name: '未通过', value: failed, dataKey: 'fail' },
    ];
  }, []);

  const todoList = useMemo(() => {
    const pendingCourses = courses
      .filter((c) => c.status === 'published' && c.deadline)
      .filter((c) => dayjs(c.deadline).isAfter(dayjs()) && dayjs(c.deadline).diff(dayjs(), 'day') <= 14)
      .slice(0, 3)
      .map((c) => ({
        id: c.id,
        type: '即将到期' as const,
        title: c.title,
        deadline: c.deadline!,
        daysLeft: dayjs(c.deadline!).diff(dayjs(), 'day'),
      }));

    const pendingReviews = allProgress
      .filter((p) => p.progressPercent >= 80 && p.status === 'in_progress')
      .slice(0, 3)
      .map((p) => {
        const course = getCourseById(p.courseId);
        const user = users.find((u) => u.id === p.userId);
        return {
          id: p.id,
          type: '待审核' as const,
          title: `${user?.name || '未知'} - ${course?.title || '未知课程'}`,
          deadline: course?.deadline || '',
          daysLeft: course?.deadline ? dayjs(course.deadline).diff(dayjs(), 'day') : undefined,
        };
      });

    return [...pendingReviews, ...pendingCourses].slice(0, 5);
  }, [allProgress, getCourseById]);

  const overdueList = useMemo(() => {
    return overdueProgress.slice(0, 6).map((p) => {
      const user = users.find((u) => u.id === p.userId);
      const course = getCourseById(p.courseId);
      const overdueDays = dayjs().diff(dayjs(p.deadline), 'day');
      return {
        id: p.id,
        userId: p.userId,
        userName: user?.name || '未知',
        userDept: user?.departmentName || departments.find((d) => d.id === user?.departmentId)?.name || '',
        courseTitle: course?.title || '未知课程',
        overdueDays,
      };
    });
  }, [overdueProgress, getCourseById]);

  return (
    <PageContainer
      title="管理仪表盘"
      description="查看培训平台整体数据概览与关键运营指标"
    >
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
          <KpiCard
            icon={BookOpen}
            title="课程总数"
            value={kpiData.totalCourses}
            trend={12}
            trendUp
            colorVariant="primary"
          />
          <KpiCard
            icon={Users}
            title="员工总数"
            value={kpiData.totalEmployees}
            trend={5}
            trendUp
            colorVariant="info"
          />
          <KpiCard
            icon={CheckCircle2}
            title="平均完成率"
            value={`${kpiData.avgCompletionRate}%`}
            trend={8}
            trendUp
            colorVariant="success"
          />
          <KpiCard
            icon={Award}
            title="平均通过率"
            value={`${kpiData.avgPassRate}%`}
            trend={3}
            trendUp
            colorVariant="primary"
          />
          <KpiCard
            icon={AlertTriangle}
            title="逾期人数"
            value={kpiData.overdueCount}
            trend={2}
            trendUp={false}
            colorVariant="danger"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <BarChart
              data={barChartData}
              xKey="name"
              barKeys={[
                { key: '完成率', name: '课程完成率' },
                { key: '通过率', name: '考试通过率' },
              ]}
              title="部门完成率对比"
            />
          </div>
          <div className="space-y-5">
            <LineChart
              data={lineChartData}
              xKey="month"
              lineKeys={[
                { key: '完成数', name: '完成数', color: '#0F3460' },
                { key: '新增课程', name: '新增课程', color: '#3498DB' },
                { key: '证书数', name: '证书数', color: '#2ECC71' },
              ]}
              title="月度趋势"
            />
            <PieChart
              data={pieChartData}
              nameKey="name"
              dataKey="value"
              title="考试通过率"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Bell className="w-5 h-5 text-primary-600" />
                  待办事项
                </CardTitle>
                <Badge variant="primary" size="sm">
                  {todoList.length} 项
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {todoList.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-40" />
                    <p>暂无待办事项</p>
                  </div>
                ) : (
                  todoList.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-3 p-3 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all"
                    >
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          item.type === '待审核'
                            ? 'bg-amber-100 text-amber-600'
                            : 'bg-info-100 text-info-600'
                        }`}
                      >
                        {item.type === '待审核' ? (
                          <FileText className="w-5 h-5" />
                        ) : (
                          <Calendar className="w-5 h-5" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <p className="font-medium text-gray-800 truncate">
                            {item.title}
                          </p>
                          <Badge
                            variant={item.type === '待审核' ? 'warning' : 'info'}
                            size="sm"
                          >
                            {item.type}
                          </Badge>
                        </div>
                        <div className="mt-1.5 flex items-center gap-3 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {dayjs(item.deadline).format('YYYY-MM-DD')}
                          </span>
                          {item.daysLeft !== undefined && (
                            <span
                              className={`font-medium ${
                                item.daysLeft <= 3
                                  ? 'text-danger-600'
                                  : item.daysLeft <= 7
                                  ? 'text-warning-600'
                                  : 'text-gray-500'
                              }`}
                            >
                              {item.daysLeft > 0 ? `剩余${item.daysLeft}天` : `已逾期${-item.daysLeft}天`}
                            </span>
                          )}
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
                  <AlertTriangle className="w-5 h-5 text-danger-500" />
                  逾期人员快速列表
                </CardTitle>
                <Badge variant="danger" size="sm">
                  {overdueList.length} 人
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {overdueList.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-40" />
                    <p>暂无逾期人员</p>
                  </div>
                ) : (
                  overdueList.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 rounded-xl border border-danger-100 bg-danger-50/40 hover:bg-danger-50 transition-all"
                    >
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-danger-400 to-danger-600 flex items-center justify-center shrink-0">
                        <span className="text-white font-semibold text-sm">
                          {item.userName.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-gray-800 truncate">
                            {item.userName}
                          </p>
                          <Badge variant="danger" size="sm" dot>
                            逾期{item.overdueDays}天
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5 truncate">
                          {item.userDept} · {item.courseTitle}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="danger"
                        leftIcon={<Send className="w-4 h-4" />}
                      >
                        催学
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
