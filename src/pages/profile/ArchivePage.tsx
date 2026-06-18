import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Briefcase,
  Calendar,
  Clock,
  User,
  Building2,
  TrendingUp,
  Target,
  FileText,
  ChevronRight,
  PieChart as PieChartIcon,
  BarChart3,
  Star,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useCertificateStore } from '@/stores/certificateStore';
import { useLearningStore } from '@/stores/learningStore';
import { courses } from '@/mocks/courses';
import { departments } from '@/mocks/departments';
import type { ArchiveRecord, Certificate, LearningProgress, ExamAttempt } from '@/types';
import { cn } from '@/lib/utils';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import Tabs, { TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import Table, { TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Empty from '@/components/Empty';

type TimelineType = 'course' | 'exam' | 'certificate';

interface TimelineItem {
  id: string;
  type: TimelineType;
  date: string;
  title: string;
  description: string;
  metadata?: Record<string, any>;
}

const getCourseName = (courseId: string): string => {
  const course = courses.find((c) => c.id === courseId);
  return course?.title || '未知课程';
};

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const formatMinutes = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}分钟`;
  if (mins === 0) return `${hours}小时`;
  return `${hours}小时${mins}分钟`;
};

const getTimelineIcon = (type: TimelineType) => {
  switch (type) {
    case 'course':
      return <BookOpen className="w-4 h-4" />;
    case 'exam':
      return <CheckCircle2 className="w-4 h-4" />;
    case 'certificate':
      return <Award className="w-4 h-4" />;
  }
};

const getTimelineIconBg = (type: TimelineType): string => {
  switch (type) {
    case 'course':
      return 'bg-blue-500';
    case 'exam':
      return 'bg-green-500';
    case 'certificate':
      return 'bg-amber-500';
  }
};

const getTimelineTypeLabel = (type: TimelineType): string => {
  switch (type) {
    case 'course':
      return '课程完成';
    case 'exam':
      return '考试通过';
    case 'certificate':
      return '证书获取';
  }
};

interface PieDataItem {
  label: string;
  value: number;
  color: string;
}

function PieChart({ data, size = 160 }: { data: PieDataItem[]; size?: number }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = size / 2 - 10;
  const center = size / 2;
  let currentAngle = -90;

  const segments = data.map((item) => {
    const angle = (item.value / total) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;

    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    const x1 = center + radius * Math.cos(startRad);
    const y1 = center + radius * Math.sin(startRad);
    const x2 = center + radius * Math.cos(endRad);
    const y2 = center + radius * Math.sin(endRad);

    const largeArc = angle > 180 ? 1 : 0;

    const d = [
      `M ${center} ${center}`,
      `L ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
      'Z',
    ].join(' ');

    return { d, color: item.color, label: item.label, value: item.value };
  });

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size}>
        {segments.map((seg, i) => (
          <path key={i} d={seg.d} fill={seg.color} stroke="white" strokeWidth="2" />
        ))}
        <circle cx={center} cy={center} r={radius * 0.5} fill="white" />
        <text
          x={center}
          y={center - 4}
          textAnchor="middle"
          className="text-xs fill-gray-500"
        >
          总计
        </text>
        <text
          x={center}
          y={center + 14}
          textAnchor="middle"
          className="text-lg font-bold fill-gray-800"
        >
          {total}
        </text>
      </svg>
      <div className="mt-4 grid grid-cols-2 gap-2 w-full">
        {data.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-sm shrink-0"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs text-gray-600 truncate">{item.label}</span>
            <span className="text-xs font-semibold text-gray-800 ml-auto">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface BarDataItem {
  label: string;
  value: number;
}

function BarChart({ data, maxValue }: { data: BarDataItem[]; maxValue?: number }) {
  const max = maxValue || Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-2">
      {data.map((item, i) => (
        <div key={i}>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-gray-600">{item.label}</span>
            <span className="text-gray-800 font-medium">{formatMinutes(item.value)}</span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${(item.value / max) * 100}%`,
                background: 'linear-gradient(90deg, #3B82F6, #8B5CF6)',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ArchivePage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const getMyCertificates = useCertificateStore((s) => s.getMyCertificates);
  const getMyCourses = useLearningStore((s) => s.getMyCourses);
  const examAttempts = useLearningStore((s) => s.examAttempts);
  const getUserCertificateCount = useCertificateStore((s) => s.getUserCertificateCount);

  const userId = user?.id || '';
  const department = departments.find((d) => d.id === user?.departmentId);

  const myCertificates = useMemo(() => getMyCertificates(userId), [getMyCertificates, userId]);
  const myCourses = useMemo(() => getMyCourses(userId), [getMyCourses, userId]);
  const myExamAttempts = useMemo(
    () => examAttempts.filter((a) => a.userId === userId),
    [examAttempts, userId]
  );
  const validCertCount = useMemo(
    () => getUserCertificateCount(userId),
    [getUserCertificateCount, userId]
  );

  const totalStudyMinutes = useMemo(
    () => myCourses.reduce((sum, c) => sum + c.totalStudyMinutes, 0),
    [myCourses]
  );

  const timelineItems = useMemo((): TimelineItem[] => {
    const items: TimelineItem[] = [];

    myCourses
      .filter((c) => c.status === 'completed' && c.completedAt)
      .forEach((c) => {
        items.push({
          id: `course-${c.id}`,
          type: 'course',
          date: c.completedAt || c.lastStudyTime || c.assignedAt,
          title: `完成课程：${getCourseName(c.courseId)}`,
          description: `学习进度100%，累计学习${formatMinutes(c.totalStudyMinutes)}`,
          metadata: { progressId: c.id, courseId: c.courseId },
        });
      });

    myExamAttempts
      .filter((a) => a.isPassed)
      .forEach((a) => {
        items.push({
          id: `exam-${a.id}`,
          type: 'exam',
          date: a.submittedAt,
          title: `通过考试：${getCourseName(a.courseId)}`,
          description: `得分${a.score}/${a.totalScore}分，用时${Math.floor(a.durationSeconds / 60)}分钟`,
          metadata: { attemptId: a.id, courseId: a.courseId },
        });
      });

    myCertificates.forEach((cert) => {
      items.push({
        id: `cert-${cert.id}`,
        type: 'certificate',
        date: cert.issueDate,
        title: `获得证书：${cert.courseTitle}`,
        description: `证书编号：${cert.certificateNo}，成绩${cert.score}分`,
        metadata: { certificateId: cert.id },
      });
    });

    return items.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [myCourses, myExamAttempts, myCertificates]);

  const courseDistribution = useMemo((): PieDataItem[] => {
    const statusCounts: Record<string, number> = {
      已完成: 0,
      学习中: 0,
      未开始: 0,
      已过期: 0,
    };

    myCourses.forEach((c) => {
      switch (c.status) {
        case 'completed':
          statusCounts['已完成']++;
          break;
        case 'in_progress':
          statusCounts['学习中']++;
          break;
        case 'not_started':
          statusCounts['未开始']++;
          break;
        case 'expired':
          statusCounts['已过期']++;
          break;
      }
    });

    const colors = ['#22C55E', '#3B82F6', '#9CA3AF', '#EF4444'];
    return Object.entries(statusCounts)
      .filter(([, v]) => v > 0)
      .map(([k, v], i) => ({ label: k, value: v, color: colors[i] }));
  }, [myCourses]);

  const monthlyStudyData = useMemo((): BarDataItem[] => {
    const monthMap: Record<string, number> = {};
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthMap[key] = 0;
    }

    myCourses.forEach((course) => {
      const events = [course.lastStudyTime, course.completedAt].filter(Boolean) as string[];
      events.forEach((eventDate) => {
        const date = new Date(eventDate);
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        if (monthMap[key] !== undefined) {
          monthMap[key] += Math.floor(course.totalStudyMinutes / events.length);
        }
      });
    });

    return Object.entries(monthMap).map(([k, v]) => {
      const [, month] = k.split('-');
      return { label: `${parseInt(month)}月`, value: v };
    });
  }, [myCourses]);

  return (
    <PageContainer
      title="认证档案"
      description="记录您的学习历程与成就"
    >
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3 space-y-6">
          <Card className="overflow-hidden">
            <div
              className="h-32 relative"
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              }}
            >
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-4 left-8 w-24 h-24 rounded-full bg-white/30" />
                <div className="absolute bottom-0 right-12 w-40 h-40 rounded-full bg-white/20" />
                <div className="absolute top-8 right-32 w-16 h-16 rounded-full bg-white/25" />
              </div>
            </div>

            <CardContent className="relative -mt-16 pt-0">
              <div className="flex flex-col md:flex-row md:items-end gap-4 md:gap-6">
                <Avatar
                  size="lg"
                  name={user?.name}
                  src={user?.avatar}
                  className="ring-4 ring-white shadow-xl border-4 border-primary-100"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3 mb-1">
                    <h2 className="text-2xl font-bold text-gray-900">{user?.name}</h2>
                    <Badge variant="primary">
                      {user?.role === 'employee'
                        ? '普通员工'
                        : user?.role === 'manager'
                        ? '培训经理'
                        : user?.role === 'executive'
                        ? '企业高管'
                        : '系统管理员'}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <Briefcase className="w-4 h-4" />
                      <span>{user?.position}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Building2 className="w-4 h-4" />
                      <span>{department?.name || '未分配部门'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      <span>入职日期：{formatDate(user?.joinDate || '')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 md:border-l md:pl-6 md:border-gray-100">
                  <div className="text-center">
                    <div className="flex items-baseline justify-center gap-1">
                      <Clock className="w-4 h-4 text-primary-500" />
                      <span className="text-2xl font-bold text-gray-900">
                        {Math.floor(totalStudyMinutes / 60)}
                      </span>
                      <span className="text-sm text-gray-500">小时</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">总学习时长</p>
                  </div>
                  <div className="w-px h-10 bg-gray-200 md:hidden" />
                  <div className="text-center">
                    <div className="flex items-baseline justify-center gap-1">
                      <Award className="w-4 h-4 text-amber-500" />
                      <span className="text-2xl font-bold text-gray-900">{validCertCount}</span>
                      <span className="text-sm text-gray-500">张</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">有效证书</p>
                  </div>
                  <div className="w-px h-10 bg-gray-200 md:hidden" />
                  <div className="text-center">
                    <div className="flex items-baseline justify-center gap-1">
                      <BookOpen className="w-4 h-4 text-green-500" />
                      <span className="text-2xl font-bold text-gray-900">
                        {myCourses.filter((c) => c.status === 'completed').length}
                      </span>
                      <span className="text-sm text-gray-500">门</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">完成课程</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <Tabs defaultValue="timeline">
                <div className="px-6 pt-4 border-b border-gray-100">
                  <TabsList>
                    <TabsTrigger value="timeline">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        培训记录时间线
                      </div>
                    </TabsTrigger>
                    <TabsTrigger value="certificates">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4" />
                        证书列表
                        <Badge variant="primary" size="sm">{myCertificates.length}</Badge>
                      </div>
                    </TabsTrigger>
                    <TabsTrigger value="exams">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        考试成绩
                        <Badge variant="default" size="sm">{myExamAttempts.length}</Badge>
                      </div>
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="timeline" className="p-0 m-0">
                  {timelineItems.length === 0 ? (
                    <div className="p-8">
                      <Empty
                        title="暂无培训记录"
                        description="开始学习课程后，您的学习历程将在这里展示"
                      />
                    </div>
                  ) : (
                    <div className="px-6 py-6">
                      <div className="relative">
                        <div className="absolute left-[19px] top-2 bottom-2 w-0.5 bg-gray-200" />
                        <div className="space-y-6">
                          {timelineItems.map((item) => (
                            <div key={item.id} className="relative flex gap-4">
                              <div className="relative z-10 shrink-0">
                                <div
                                  className={cn(
                                    'w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md',
                                    getTimelineIconBg(item.type)
                                  )}
                                >
                                  {getTimelineIcon(item.type)}
                                </div>
                              </div>

                              <div className="flex-1 min-w-0 pb-2">
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                  <Badge
                                    variant={
                                      item.type === 'certificate'
                                        ? 'warning'
                                        : item.type === 'exam'
                                        ? 'success'
                                        : 'info'
                                    }
                                    size="sm"
                                  >
                                    {getTimelineTypeLabel(item.type)}
                                  </Badge>
                                  <span className="text-xs text-gray-400 flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    {formatDate(item.date)}
                                  </span>
                                </div>
                                <Card className="bg-gray-50 border-gray-100 hover:bg-white hover:shadow-md transition-all">
                                  <CardContent className="py-3 px-4">
                                    <div className="flex items-start justify-between gap-3">
                                      <div className="min-w-0">
                                        <h4 className="font-semibold text-gray-900 mb-1">
                                          {item.title}
                                        </h4>
                                        <p className="text-sm text-gray-500">
                                          {item.description}
                                        </p>
                                      </div>
                                      {item.type === 'certificate' && (
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          rightIcon={<ChevronRight className="w-4 h-4" />}
                                          onClick={() =>
                                            navigate(
                                              `/certificates/${item.metadata?.certificateId}`
                                            )
                                          }
                                        >
                                          查看
                                        </Button>
                                      )}
                                    </div>
                                  </CardContent>
                                </Card>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="certificates" className="p-0 m-0">
                  {myCertificates.length === 0 ? (
                    <div className="p-8">
                      <Empty
                        title="暂无证书"
                        description="完成课程并通过考试后将获得对应证书"
                        icon={<GraduationCap className="w-16 h-16 text-gray-300" />}
                      />
                    </div>
                  ) : (
                    <div className="p-6">
                      <Table hoverable>
                        <TableHeader>
                          <TableRow>
                            <TableHead>证书名称</TableHead>
                            <TableHead>课程名称</TableHead>
                            <TableHead>成绩</TableHead>
                            <TableHead>颁发日期</TableHead>
                            <TableHead>有效期至</TableHead>
                            <TableHead>状态</TableHead>
                            <TableHead className="text-right">操作</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {myCertificates.map((cert) => {
                            const daysLeft = Math.ceil(
                              (new Date(cert.validUntil).getTime() - Date.now()) /
                                (1000 * 60 * 60 * 24)
                            );
                            const isExpired = cert.isExpired || daysLeft <= 0;
                            return (
                              <TableRow key={cert.id}>
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                                      <Award className="w-4 h-4 text-amber-600" />
                                    </div>
                                    <span className="font-medium text-gray-900">
                                      {cert.courseTitle}证书
                                    </span>
                                  </div>
                                </TableCell>
                                <TableCell className="text-gray-600">
                                  {cert.courseTitle}
                                </TableCell>
                                <TableCell>
                                  <span className="font-semibold text-amber-700">
                                    {cert.score}
                                  </span>
                                  <span className="text-gray-400 text-sm">分</span>
                                </TableCell>
                                <TableCell className="text-gray-600">
                                  {formatDate(cert.issueDate)}
                                </TableCell>
                                <TableCell className="text-gray-600">
                                  {formatDate(cert.validUntil)}
                                </TableCell>
                                <TableCell>
                                  {isExpired ? (
                                    <Badge variant="danger" size="sm">已过期</Badge>
                                  ) : daysLeft <= 30 ? (
                                    <Badge variant="warning" size="sm">即将过期</Badge>
                                  ) : (
                                    <Badge variant="success" size="sm">有效</Badge>
                                  )}
                                </TableCell>
                                <TableCell className="text-right">
                                  <Button
                                    variant="link"
                                    size="sm"
                                    rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
                                    onClick={() => navigate(`/certificates/${cert.id}`)}
                                  >
                                    详情
                                  </Button>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="exams" className="p-0 m-0">
                  {myExamAttempts.length === 0 ? (
                    <div className="p-8">
                      <Empty
                        title="暂无考试记录"
                        description="参加课程考试后，成绩将在这里展示"
                        icon={<Target className="w-16 h-16 text-gray-300" />}
                      />
                    </div>
                  ) : (
                    <div className="p-6">
                      <Table hoverable>
                        <TableHeader>
                          <TableRow>
                            <TableHead>课程名称</TableHead>
                            <TableHead>考试次数</TableHead>
                            <TableHead>得分</TableHead>
                            <TableHead>是否通过</TableHead>
                            <TableHead>用时</TableHead>
                            <TableHead>考试时间</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {myExamAttempts
                            .sort(
                              (a, b) =>
                                new Date(b.submittedAt).getTime() -
                                new Date(a.submittedAt).getTime()
                            )
                            .map((attempt) => (
                              <TableRow key={attempt.id}>
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                                      <FileText className="w-4 h-4 text-blue-600" />
                                    </div>
                                    <span className="font-medium text-gray-900">
                                      {getCourseName(attempt.courseId)}
                                    </span>
                                  </div>
                                </TableCell>
                                <TableCell className="text-gray-600">
                                  第 {attempt.attemptNumber} 次
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1">
                                    <span
                                      className={cn(
                                        'font-bold',
                                        attempt.isPassed
                                          ? 'text-green-600'
                                          : 'text-red-600'
                                      )}
                                    >
                                      {attempt.score}
                                    </span>
                                    <span className="text-gray-400">
                                      /{attempt.totalScore}
                                    </span>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  {attempt.isPassed ? (
                                    <Badge variant="success" size="sm" dot>
                                      通过
                                    </Badge>
                                  ) : (
                                    <Badge variant="danger" size="sm" dot>
                                      未通过
                                    </Badge>
                                  )}
                                </TableCell>
                                <TableCell className="text-gray-600">
                                  {Math.floor(attempt.durationSeconds / 60)}分
                                  {attempt.durationSeconds % 60}秒
                                </TableCell>
                                <TableCell className="text-gray-600">
                                  {formatDate(attempt.submittedAt)}
                                </TableCell>
                              </TableRow>
                            ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <PieChartIcon className="w-5 h-5 text-primary-600" />
                课程完成分布
              </CardTitle>
            </CardHeader>
            <CardContent>
              {courseDistribution.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-sm">
                  暂无数据
                </div>
              ) : (
                <PieChart data={courseDistribution} />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary-600" />
                月度学习时长
              </CardTitle>
            </CardHeader>
            <CardContent>
              {monthlyStudyData.every((d) => d.value === 0) ? (
                <div className="text-center py-8 text-gray-400 text-sm">
                  暂无学习记录
                </div>
              ) : (
                <BarChart data={monthlyStudyData} />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Star className="w-5 h-5 text-primary-600" />
                学习成就
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {myCertificates.length >= 3 && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white shadow-md">
                      <Award className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-sm">证书达人</p>
                      <p className="text-xs text-gray-500">获得3张以上证书</p>
                    </div>
                  </div>
                )}
                {totalStudyMinutes >= 1000 && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white shadow-md">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-sm">学习标兵</p>
                      <p className="text-xs text-gray-500">累计学习时长超1000分钟</p>
                    </div>
                  </div>
                )}
                {myCourses.filter((c) => c.status === 'completed').length >= 5 && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white shadow-md">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-sm">全能学霸</p>
                      <p className="text-xs text-gray-500">完成5门以上课程</p>
                    </div>
                  </div>
                )}
                {myCertificates.length < 3 &&
                  totalStudyMinutes < 1000 &&
                  myCourses.filter((c) => c.status === 'completed').length < 5 && (
                    <div className="text-center py-6">
                      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                        <TrendingUp className="w-8 h-8 text-gray-400" />
                      </div>
                      <p className="text-sm text-gray-500">继续努力解锁更多成就！</p>
                    </div>
                  )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
