import { useNavigate } from 'react-router-dom';
import { Eye, Pencil, Trash2, Clock, User } from 'lucide-react';
import type { Course } from '@/types/course';
import Card, { CardContent, CardFooter } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Progress from '@/components/ui/Progress';

const typeLabels: Record<string, string> = {
  compliance: '合规培训',
  skill: '技能培训',
  onboarding: '入职培训',
  management: '管理培训',
};

const typeColors: Record<string, 'primary' | 'success' | 'info' | 'warning'> = {
  compliance: 'warning',
  skill: 'primary',
  onboarding: 'success',
  management: 'info',
} as const;

const statusLabels: Record<string, string> = {
  draft: '草稿',
  published: '已发布',
  archived: '已归档',
};

const statusColors: Record<string, 'default' | 'success' | 'warning'> = {
  draft: 'default',
  published: 'success',
  archived: 'warning',
};

interface CourseCardProps {
  course: Course;
  progress?: number;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onView?: (id: string) => void;
}

export default function CourseCard({
  course,
  progress,
  onEdit,
  onDelete,
  onView,
}: CourseCardProps) {
  const navigate = useNavigate();

  const gradientMap = [
    'from-blue-500 via-indigo-500 to-purple-500',
    'from-emerald-500 via-teal-500 to-cyan-500',
    'from-amber-500 via-orange-500 to-red-500',
    'from-pink-500 via-rose-500 to-red-500',
    'from-violet-500 via-purple-500 to-fuchsia-500',
  ];

  const gradientIndex =
    parseInt(course.id.replace(/\D/g, '').slice(-1)) % gradientMap.length;

  const handleView = () => {
    if (onView) {
      onView(course.id);
    } else {
      navigate(`/courses/${course.id}`);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onEdit) {
      onEdit(course.id);
    } else {
      navigate(`/courses/${course.id}/edit`);
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(course.id);
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}分钟`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`;
  };

  return (
    <Card
      hoverable
      shadow="md"
      className="group flex flex-col h-full transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl"
      onClick={handleView}
    >
      <div
        className={`relative h-40 bg-gradient-to-br ${gradientMap[gradientIndex]} overflow-hidden`}
      >
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 flex-wrap">
          <Badge
            variant={(typeColors[course.type] as any) || 'primary'}
            size="sm"
          >
            {typeLabels[course.type] || course.type}
          </Badge>
          <div className="flex items-center gap-1.5">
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
            <Badge variant={statusColors[course.status]} size="sm">
              {statusLabels[course.status]}
            </Badge>
          </div>
        </div>
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-white font-semibold text-lg line-clamp-2 drop-shadow-sm">
            {course.title}
          </h3>
        </div>
      </div>

      <CardContent className="flex-1 flex flex-col space-y-3">
        <p className="text-gray-600 text-sm line-clamp-3 leading-relaxed">
          {course.description}
        </p>

        <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatDuration(course.estimatedDuration)}</span>
          </div>
          <div className="flex items-center gap-1">
            <User className="w-3.5 h-3.5" />
            <span>{course.chapters.length}章节</span>
          </div>
          <span className="text-gray-400">{course.category}</span>
        </div>

        {typeof progress === 'number' && (
          <div className="pt-2">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-gray-600">学习进度</span>
              <span className="text-xs font-semibold text-primary-600">
                {Math.round(progress)}%
              </span>
            </div>
            <Progress
              value={progress}
              size="sm"
              showLabel={false}
              variant={progress >= 80 ? 'success' : progress >= 50 ? 'primary' : 'warning'}
            />
          </div>
        )}
      </CardContent>

      <CardFooter className="pt-3 border-t border-gray-100">
        <div className="flex items-center gap-2 w-full">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Eye className="w-4 h-4" />}
            onClick={(e) => {
              e.stopPropagation();
              handleView();
            }}
            className="flex-1"
          >
            查看
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Pencil className="w-4 h-4" />}
            onClick={handleEdit}
            className="flex-1"
          >
            编辑
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Trash2 className="w-4 h-4 text-red-500" />}
            onClick={handleDelete}
            className="text-red-500 hover:bg-red-50 hover:text-red-600 flex-1"
          >
            删除
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
