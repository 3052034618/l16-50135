import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  User,
  Calendar,
  Clock,
  ChevronDown,
  ChevronRight,
  FileVideo,
  FileText,
  File,
  Presentation,
  FileQuestion,
  Users,
  CheckCircle,
  TrendingUp,
  Award,
  Edit,
  ArrowLeft,
  BookOpen,
  Shield,
  Hourglass,
} from 'lucide-react';
import type { Course, MaterialType } from '@/types/course';
import { useCourseStore } from '@/stores/courseStore';
import { departments } from '@/mocks/departments';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Tabs, { TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import Progress from '@/components/ui/Progress';
import Table, { TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import Avatar from '@/components/ui/Avatar';
import Spinner from '@/components/ui/Spinner';

const typeLabels: Record<string, string> = {
  compliance: '合规培训',
  skill: '技能培训',
  onboarding: '入职培训',
  management: '管理培训',
};

const statusLabels: Record<string, string> = {
  draft: '草稿',
  published: '已发布',
  archived: '已归档',
};

const materialIcons: Record<MaterialType, React.ReactNode> = {
  video: <FileVideo className="w-4 h-4" />,
  document: <FileText className="w-4 h-4" />,
  pdf: <File className="w-4 h-4" />,
  ppt: <Presentation className="w-4 h-4" />,
};

const mockAssignedUsers = [
  { id: '1', name: '张三', avatar: undefined, department: '技术部', progress: 85, score: 92, status: 'completed' },
  { id: '2', name: '李四', avatar: undefined, department: '技术部', progress: 60, score: null, status: 'in_progress' },
  { id: '3', name: '王五', avatar: undefined, department: '市场部', progress: 100, score: 88, status: 'completed' },
  { id: '4', name: '赵六', avatar: undefined, department: '人力资源部', progress: 0, score: null, status: 'not_started' },
  { id: '5', name: '钱七', avatar: undefined, department: '财务部', progress: 45, score: null, status: 'in_progress' },
  { id: '6', name: '孙八', avatar: undefined, department: '运营部', progress: 100, score: 95, status: 'completed' },
  { id: '7', name: '周九', avatar: undefined, department: '销售部', progress: 30, score: null, status: 'in_progress' },
  { id: '8', name: '吴十', avatar: undefined, department: '技术部', progress: 0, score: null, status: 'not_started' },
];

const mockTrendData = [65, 72, 58, 80, 75, 90, 85, 92, 88, 95, 98, 100];

function TrendMiniChart({ data }: { data: number[] }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * 100;
      const y = 100 - ((v - min) / range) * 100;
      return `${x},${y}`;
    })
    .join(' ');
  const areaPoints = `0,100 ${points} 100,100`;

  return (
    <div className="w-full h-16">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
        <defs>
          <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(37, 99, 235)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="rgb(37, 99, 235)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={areaPoints} fill="url(#trendGradient)" />
        <polyline
          points={points}
          fill="none"
          stroke="rgb(37, 99, 235)"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  subValue,
  iconBg,
  iconColor,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subValue?: string;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="p-4 rounded-xl bg-white border border-gray-100">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBg} ${iconColor}`}>
          {icon}
        </div>
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-xs text-gray-500">{label}</div>
      {subValue && <div className="text-xs text-green-600 font-medium mt-1">{subValue}</div>}
    </div>
  );
}

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const getCourseById = useCourseStore((s) => s.getCourseById);
  const course = id ? getCourseById(id) : undefined;

  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState('overview');

  if (!course) {
    return (
      <PageContainer title="课程详情" backTo="/courses">
        <Card>
          <CardContent className="py-16 flex flex-col items-center justify-center">
            <Spinner size="lg" />
            <p className="mt-4 text-gray-500 text-sm">加载课程信息...</p>
          </CardContent>
        </Card>
      </PageContainer>
    );
  }

  const toggleChapter = (chapterId: string) => {
    const next = new Set(expandedChapters);
    if (next.has(chapterId)) {
      next.delete(chapterId);
    } else {
      next.add(chapterId);
    }
    setExpandedChapters(next);
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}分钟`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`;
  };

  const formatDate = (iso: string | undefined) => {
    if (!iso) return '-';
    const d = new Date(iso);
    return d.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
  };

  const getCreatorName = (_id: string) => '系统管理员';

  const assignedDepts = departments
    .filter((d) => course.departmentIds.includes(d.id))
    .map((d) => d.name);

  const totalMaterials = course.chapters.reduce((sum, ch) => sum + ch.materials.length, 0);

  const completedUsers = mockAssignedUsers.filter((u) => u.status === 'completed').length;
  const passedUsers = mockAssignedUsers.filter(
    (u) => u.score !== null && u.score >= course.passScore
  ).length;
  const passRate =
    completedUsers > 0 ? Math.round((passedUsers / completedUsers) * 100) : 0;

  const gradientMap = [
    'from-blue-500 via-indigo-500 to-purple-500',
    'from-emerald-500 via-teal-500 to-cyan-500',
    'from-amber-500 via-orange-500 to-red-500',
    'from-pink-500 via-rose-500 to-red-500',
    'from-violet-500 via-purple-500 to-fuchsia-500',
  ];
  const gradientIndex =
    parseInt(course.id.replace(/\D/g, '').slice(-1)) % gradientMap.length;

  return (
    <PageContainer
      title={course.title}
      description={course.category}
      backTo="/courses"
      headerExtra={
        <Button
          variant="secondary"
          size="md"
          leftIcon={<Edit className="w-4 h-4" />}
          onClick={() => navigate(`/courses/${course.id}/edit`)}
        >
          编辑课程
        </Button>
      }
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-3 space-y-6">
          <Card>
            <div
              className={`h-48 bg-gradient-to-br ${gradientMap[gradientIndex]} relative flex items-end p-5`}
            >
              <div className="absolute inset-0 bg-black/20" />
              <div className="relative z-10 w-full">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  {course.isCompliance && (
                    <Badge variant="warning" size="sm" dot>
                      合规
                    </Badge>
                  )}
                  {course.requirement === 'required' ? (
                    <Badge variant="primary" size="sm">
                      必修
                    </Badge>
                  ) : (
                    <Badge variant="default" size="sm">
                      选修
                    </Badge>
                  )}
                  <Badge variant="success" size="sm">
                    {statusLabels[course.status]}
                  </Badge>
                </div>
                <h2 className="text-white text-xl font-bold line-clamp-2">{course.title}</h2>
              </div>
            </div>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="info">{typeLabels[course.type]}</Badge>
                <Badge variant="default">{course.category}</Badge>
                {course.validityPeriodMonths && (
                  <Badge variant="warning">{course.validityPeriodMonths}个月有效</Badge>
                )}
              </div>

              <div className="space-y-3 pt-2 border-t border-gray-100">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">创建人</div>
                    <div className="font-medium text-gray-900">
                      {getCreatorName(course.creatorId)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                    <Hourglass className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">预计时长</div>
                    <div className="font-medium text-gray-900">
                      {formatDuration(course.estimatedDuration)}
                    </div>
                  </div>
                </div>

                {course.deadline && (
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">截止日期</div>
                      <div className="font-medium text-gray-900">
                        {formatDate(course.deadline)}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">课程结构</div>
                    <div className="font-medium text-gray-900">
                      {course.chapters.length}章 / {totalMaterials}个课件
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">适用部门</div>
                    <div className="font-medium text-gray-900 line-clamp-2">
                      {assignedDepts.length > 0 ? assignedDepts.join('、') : '-'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">创建时间</div>
                    <div className="font-medium text-gray-900">
                      {formatDate(course.createdAt)}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="xl:col-span-6 space-y-6">
          <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="overview">课程概览</TabsTrigger>
              <TabsTrigger value="chapters">章节目录</TabsTrigger>
              <TabsTrigger value="quiz">测验信息</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <Card>
                <CardHeader>
                  <CardTitle>课程简介</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {course.description}
                  </p>
                </CardContent>
              </Card>

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary-500" />
                    章节目录
                    <span className="text-sm font-normal text-gray-500">
                      （共{course.chapters.length}章）
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-gray-100">
                    {course.chapters.slice(0, 2).map((chapter) => (
                      <div key={chapter.id}>
                        <button
                          className="w-full px-6 py-4 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left"
                          onClick={() => toggleChapter(chapter.id)}
                        >
                          <span className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 text-sm font-semibold flex items-center justify-center shrink-0">
                            {chapter.order}
                          </span>
                          <span className="flex-1 font-medium text-gray-900">
                            {chapter.title}
                          </span>
                          <span className="text-xs text-gray-500">
                            {chapter.materials.length}个课件
                          </span>
                          {expandedChapters.has(chapter.id) ? (
                            <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                          )}
                        </button>
                        {expandedChapters.has(chapter.id) && (
                          <div className="px-6 pb-4 space-y-2">
                            {chapter.materials.map((mat) => (
                              <div
                                key={mat.id}
                                className="flex items-center gap-3 py-2.5 px-4 bg-gray-50 rounded-lg"
                              >
                                <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                                  {materialIcons[mat.type]}
                                </div>
                                <span className="flex-1 text-sm text-gray-700">
                                  {mat.title}
                                </span>
                                {mat.duration && (
                                  <span className="text-xs text-gray-500 flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {mat.duration}分钟
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                    {course.chapters.length > 2 && (
                      <button
                        className="w-full px-6 py-4 text-sm text-primary-600 hover:bg-gray-50 transition-colors flex items-center justify-center gap-1"
                        onClick={() => setActiveTab('chapters')}
                      >
                        查看全部 {course.chapters.length} 个章节
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileQuestion className="w-5 h-5 text-primary-500" />
                    测验概览
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl bg-blue-50 border border-blue-100 text-center">
                      <div className="text-3xl font-bold text-blue-600 mb-1">
                        {course.quiz?.questions?.length || 0}
                      </div>
                      <div className="text-xs text-blue-600/80">题目数量</div>
                    </div>
                    <div className="p-4 rounded-xl bg-green-50 border border-green-100 text-center">
                      <div className="text-3xl font-bold text-green-600 mb-1">
                        {course.quiz?.durationMinutes || 0}
                      </div>
                      <div className="text-xs text-green-600/80">考试时长(分钟)</div>
                    </div>
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 text-center">
                      <div className="text-3xl font-bold text-amber-600 mb-1">
                        {course.passScore}
                      </div>
                      <div className="text-xs text-amber-600/80">及格分数</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="chapters">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary-500" />
                    完整章节目录
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-gray-100">
                    {course.chapters.map((chapter) => (
                      <div key={chapter.id}>
                        <button
                          className="w-full px-6 py-4 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left"
                          onClick={() => toggleChapter(chapter.id)}
                        >
                          <span className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 text-sm font-semibold flex items-center justify-center shrink-0">
                            {chapter.order}
                          </span>
                          <span className="flex-1 font-medium text-gray-900">
                            {chapter.title}
                          </span>
                          <span className="text-xs text-gray-500">
                            {chapter.materials.length}个课件
                          </span>
                          {expandedChapters.has(chapter.id) ? (
                            <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                          )}
                        </button>
                        {expandedChapters.has(chapter.id) && (
                          <div className="px-6 pb-4 space-y-2">
                            {chapter.materials.map((mat) => (
                              <div
                                key={mat.id}
                                className="flex items-center gap-3 py-2.5 px-4 bg-gray-50 rounded-lg"
                              >
                                <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                                  {materialIcons[mat.type]}
                                </div>
                                <span className="flex-1 text-sm text-gray-700">
                                  {mat.title}
                                </span>
                                {mat.duration && (
                                  <span className="text-xs text-gray-500 flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {mat.duration}分钟
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="quiz">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileQuestion className="w-5 h-5 text-primary-500" />
                    测验配置详情
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                      <div className="text-xs text-blue-600/80 mb-1">题目总数</div>
                      <div className="text-2xl font-bold text-blue-600">
                        {course.quiz?.questions?.length || 0} 题
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-green-50 border border-green-100">
                      <div className="text-xs text-green-600/80 mb-1">考试时长</div>
                      <div className="text-2xl font-bold text-green-600">
                        {course.quiz?.durationMinutes || 0} 分钟
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
                      <div className="text-xs text-amber-600/80 mb-1">总分</div>
                      <div className="text-2xl font-bold text-amber-600">
                        {course.quiz?.totalScore || 100} 分
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-purple-50 border border-purple-100">
                      <div className="text-xs text-purple-600/80 mb-1">及格分数</div>
                      <div className="text-2xl font-bold text-purple-600">
                        {course.passScore} 分
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100">
                    <h4 className="font-medium text-gray-900 mb-4">题目预览</h4>
                    <div className="space-y-3">
                      {(course.quiz?.questions || []).slice(0, 5).map((q, idx) => (
                        <div
                          key={q.id}
                          className="p-4 border border-gray-200 rounded-xl"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span className="w-7 h-7 rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <Badge variant="info" size="sm">
                              {q.type === 'single'
                                ? '单选'
                                : q.type === 'multiple'
                                ? '多选'
                                : '判断'}
                            </Badge>
                            <Badge variant="warning" size="sm">
                              {q.score}分
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-700 line-clamp-2">
                            {q.content}
                          </p>
                        </div>
                      ))}
                      {(course.quiz?.questions?.length || 0) > 5 && (
                        <p className="text-sm text-center text-gray-500 py-2">
                          还有 {(course.quiz?.questions?.length || 0) - 5} 题未展示...
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="xl:col-span-3 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <StatCard
              icon={<Users className="w-5 h-5" />}
              label="分配人数"
              value={mockAssignedUsers.length}
              iconBg="bg-blue-50"
              iconColor="text-blue-600"
            />
            <StatCard
              icon={<CheckCircle className="w-5 h-5" />}
              label="完成人数"
              value={completedUsers}
              subValue={`占比 ${Math.round((completedUsers / mockAssignedUsers.length) * 100)}%`}
              iconBg="bg-green-50"
              iconColor="text-green-600"
            />
            <StatCard
              icon={<Award className="w-5 h-5" />}
              label="通过率"
              value={`${passRate}%`}
              iconBg="bg-amber-50"
              iconColor="text-amber-600"
            />
            <StatCard
              icon={<TrendingUp className="w-5 h-5" />}
              label="平均得分"
              value="89.2"
              iconBg="bg-purple-50"
              iconColor="text-purple-600"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="w-4 h-4 text-primary-500" />
                学习趋势
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TrendMiniChart data={mockTrendData} />
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>1月前</span>
                <span>现在</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">快速操作</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="secondary"
                fullWidth
                leftIcon={<Edit className="w-4 h-4" />}
                onClick={() => navigate(`/courses/${course.id}/edit`)}
              >
                编辑课程
              </Button>
              <Button
                variant="ghost"
                fullWidth
                leftIcon={<ArrowLeft className="w-4 h-4" />}
                onClick={() => navigate('/courses')}
              >
                返回列表
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-primary-500" />
            学员学习情况
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table hoverable striped>
            <TableHeader>
              <TableRow>
                <TableHead>学员</TableHead>
                <TableHead>部门</TableHead>
                <TableHead className="w-48">学习进度</TableHead>
                <TableHead>考试得分</TableHead>
                <TableHead>学习状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockAssignedUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar name={user.name} size="sm" />
                      <span className="font-medium text-gray-900">{user.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-600">{user.department}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <Progress
                          value={user.progress}
                          size="sm"
                          showLabel={false}
                          variant={
                            user.progress >= 100
                              ? 'success'
                              : user.progress > 50
                              ? 'primary'
                              : 'warning'
                          }
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-600 w-10 text-right shrink-0">
                        {user.progress}%
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {user.score !== null ? (
                      <span
                        className={`font-semibold ${
                          user.score >= course.passScore
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}
                      >
                        {user.score}分
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {user.status === 'completed' ? (
                      <Badge variant="success" size="sm">
                        已完成
                      </Badge>
                    ) : user.status === 'in_progress' ? (
                      <Badge variant="primary" size="sm">
                        学习中
                      </Badge>
                    ) : (
                      <Badge variant="default" size="sm">
                        未开始
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
