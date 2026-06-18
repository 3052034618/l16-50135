import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Clock, Play, CheckCircle2, AlertTriangle, Video, FileText, File, Presentation } from 'lucide-react';
import { useLearningStore } from '@/stores/learningStore';
import { useCourseStore } from '@/stores/courseStore';
import { useAuthStore } from '@/stores/authStore';
import Card, { CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Progress from '@/components/ui/Progress';
import Tabs, { TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import Empty from '@/components/Empty';
import type { LearningProgress, Course } from '@/types';

function getDaysRemaining(deadline?: string): number {
  if (!deadline) return -1;
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const diff = deadlineDate.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function getDeadlineVariant(days: number): { variant: 'danger' | 'warning' | 'success' | 'primary'; urgent: boolean } {
  if (days < 0) return { variant: 'danger', urgent: false };
  if (days <= 7) return { variant: 'danger', urgent: true };
  if (days <= 30) return { variant: 'warning', urgent: false };
  return { variant: 'success', urgent: false };
}

function getCourseTypeBadge(type: Course['type']): { label: string; variant: 'primary' | 'info' | 'success' | 'warning' } {
  const map = {
    compliance: { label: '合规培训', variant: 'primary' as const },
    skill: { label: '技能培训', variant: 'info' as const },
    onboarding: { label: '入职培训', variant: 'success' as const },
    management: { label: '管理培训', variant: 'warning' as const },
  };
  return map[type];
}

function getMaterialTypeIcon(type: string) {
  switch (type) {
    case 'video': return <Video className="w-3.5 h-3.5" />;
    case 'pdf': return <File className="w-3.5 h-3.5" />;
    case 'ppt': return <Presentation className="w-3.5 h-3.5" />;
    default: return <FileText className="w-3.5 h-3.5" />;
  }
}

interface CourseCardProps {
  progress: LearningProgress;
  course: Course;
  onEnter: () => void;
}

function CourseCard({ progress, course, onEnter }: CourseCardProps) {
  const daysRemaining = getDaysRemaining(progress.deadline);
  const deadlineInfo = getDeadlineVariant(daysRemaining);
  const typeBadge = getCourseTypeBadge(course.type);

  const totalMaterials = course.chapters.reduce((acc, ch) => acc + ch.materials.length, 0);
  const completedMaterials = progress.completedMaterials.filter(mid =>
    course.chapters.some(ch => ch.materials.some(m => m.id === mid))
  ).length;

  const progressVariant = progress.progressPercent === 100
    ? 'success'
    : progress.progressPercent >= 60
      ? 'primary'
      : progress.progressPercent >= 30
        ? 'warning'
        : 'danger';

  return (
    <Card hoverable className="group transition-all duration-300">
      <div className="relative h-32 bg-gradient-to-br from-primary-600 via-primary-500 to-primary-400 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute top-3 left-3 flex gap-2 z-10">
          <Badge variant={typeBadge.variant as any} size="sm">
            {typeBadge.label}
          </Badge>
          <Badge variant={course.requirement === 'required' ? 'danger' : 'default'} size="sm">
            {course.requirement === 'required' ? '必修' : '选修'}
          </Badge>
        </div>
        {progress.status === 'completed' && (
          <div className="absolute top-3 right-3 z-10">
            <Badge variant="success" size="sm" dot>
              已完成
            </Badge>
          </div>
        )}
        {deadlineInfo.urgent && progress.status !== 'completed' && (
          <div className="absolute top-3 right-3 z-10 animate-pulse">
            <Badge variant="danger" size="sm">
              <AlertTriangle className="w-3 h-3 mr-1" />
              紧急
            </Badge>
          </div>
        )}
        <BookOpen className="w-16 h-16 text-white/30 relative z-10 group-hover:scale-110 transition-transform duration-300" />
      </div>

      <CardContent className="p-5">
        <h3 className="text-base font-semibold text-gray-900 line-clamp-1 mb-2 group-hover:text-primary-600 transition-colors">
          {course.title}
        </h3>
        <p className="text-sm text-gray-500 line-clamp-2 mb-4 h-10">
          {course.description}
        </p>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-500" />
              学习进度
            </span>
            <span className="text-xs font-semibold text-gray-700">
              {completedMaterials}/{totalMaterials} 课件
            </span>
          </div>
          <Progress value={progress.progressPercent} variant={progressVariant} size="sm" showLabel={false} />
          <div className="mt-1.5 text-right text-xs font-medium text-gray-600">
            {progress.progressPercent}%
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="flex flex-col gap-1">
            {progress.deadline && progress.status !== 'completed' && (
              <div className={`inline-flex items-center gap-1 text-xs font-medium ${
                deadlineInfo.urgent ? 'text-red-600 animate-pulse' : 
                daysRemaining <= 30 ? 'text-amber-600' : 'text-gray-600'
              }`}>
                <Clock className="w-3.5 h-3.5" />
                {daysRemaining > 0 ? `剩余 ${daysRemaining} 天` : '已过期'}
              </div>
            )}
            {progress.lastStudyTime && (
              <div className="text-xs text-gray-400">
                上次学习: {new Date(progress.lastStudyTime).toLocaleDateString('zh-CN')}
              </div>
            )}
          </div>
          <Button
            size="sm"
            leftIcon={progress.status === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            onClick={onEnter}
          >
            {progress.status === 'completed' ? '复习' : progress.status === 'not_started' ? '开始学习' : '继续学习'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function LearningCenter() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const userId = user?.id || 'user-011';

  const myProgressList = useLearningStore((s) => s.getMyCourses(userId));
  const getCourseById = useCourseStore((s) => s.getCourseById);

  const [activeTab, setActiveTab] = useState('required');

  const { requiredCourses, optionalCourses, completedCourses, expiringCourses } = useMemo(() => {
    const required: { progress: LearningProgress; course: Course }[] = [];
    const optional: { progress: LearningProgress; course: Course }[] = [];
    const completed: { progress: LearningProgress; course: Course }[] = [];
    const expiring: { progress: LearningProgress; course: Course }[] = [];

    myProgressList.forEach((progress) => {
      const course = getCourseById(progress.courseId);
      if (!course) return;
      const item = { progress, course };

      if (progress.status === 'completed') {
        completed.push(item);
      } else {
        if (course.requirement === 'required') {
          required.push(item);
        } else {
          optional.push(item);
        }
      }

      const days = getDaysRemaining(progress.deadline);
      if (days >= 0 && days <= 30 && progress.status !== 'completed') {
        expiring.push(item);
      }
    });

    return {
      requiredCourses: required,
      optionalCourses: optional,
      completedCourses: completed,
      expiringCourses: expiring,
    };
  }, [myProgressList, getCourseById]);

  const renderCourseGrid = (items: { progress: LearningProgress; course: Course }[], emptyText: string) => {
    if (items.length === 0) {
      return <Empty title={emptyText} icon={<BookOpen className="w-12 h-12 text-gray-300" />} />;
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map(({ progress, course }) => (
          <CourseCard
            key={progress.id}
            progress={progress}
            course={course}
            onEnter={() => navigate(`/learning/${course.id}`)}
          />
        ))}
      </div>
    );
  };

  const stats = [
    { label: '进行中', value: myProgressList.filter(p => p.status === 'in_progress').length, color: 'text-primary-600', bg: 'bg-primary-50' },
    { label: '已完成', value: completedCourses.length, color: 'text-green-600', bg: 'bg-green-50' },
    { label: '即将过期', value: expiringCourses.length, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: '总学习时长', value: `${myProgressList.reduce((acc, p) => acc + p.totalStudyMinutes, 0)} 分钟`, color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-primary-700 via-primary-600 to-primary-500 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">学习中心</h1>
            <p className="text-primary-100 text-sm">持续学习，不断成长。今天是你提升自己的好日子！</p>
          </div>
          <div className="hidden md:block">
            <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <BookOpen className="w-10 h-10 text-white" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white/15 backdrop-blur-sm rounded-xl p-4">
              <div className={`text-2xl font-bold ${stat.color} bg-white rounded-lg px-3 py-1 inline-block mb-2`}>
                {stat.value}
              </div>
              <div className="text-sm text-primary-100">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Tabs defaultValue="required" value={activeTab} onValueChange={setActiveTab}>
            <div className="px-6 pt-5 pb-2 border-b border-gray-100">
              <TabsList>
                <TabsTrigger value="required">
                  必修课程
                  <Badge variant="danger" size="sm" className="ml-2">
                    {requiredCourses.length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="optional">
                  选修课程
                  <Badge variant="default" size="sm" className="ml-2">
                    {optionalCourses.length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="completed">
                  已完成
                  <Badge variant="success" size="sm" className="ml-2">
                    {completedCourses.length}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="expiring">
                  即将过期
                  {expiringCourses.length > 0 && (
                    <Badge variant="warning" size="sm" className="ml-2" dot>
                      {expiringCourses.length}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="p-6">
              <TabsContent value="required">
                {renderCourseGrid(requiredCourses, '暂无必修课程')}
              </TabsContent>

              <TabsContent value="optional">
                {renderCourseGrid(optionalCourses, '暂无选修课程')}
              </TabsContent>

              <TabsContent value="completed">
                {renderCourseGrid(completedCourses, '暂无已完成的课程')}
              </TabsContent>

              <TabsContent value="expiring">
                {renderCourseGrid(expiringCourses, '暂无即将过期的课程')}
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
