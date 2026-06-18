import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCourseStore } from '@/stores/courseStore';
import Card, { CardContent } from '@/components/ui/Card';
import Spinner from '@/components/ui/Spinner';
import CourseCreate from './CourseCreate';

export default function CourseEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const getCourseById = useCourseStore((s) => s.getCourseById);
  const course = id ? getCourseById(id) : undefined;

  useEffect(() => {
    if (id && !course) {
      setTimeout(() => navigate('/courses'), 0);
    }
  }, [id, course, navigate]);

  if (!course) {
    return (
      <Card>
        <CardContent className="py-16 flex flex-col items-center justify-center">
          <Spinner size="lg" />
          <p className="mt-4 text-gray-500 text-sm">加载课程信息...</p>
        </CardContent>
      </Card>
    );
  }

  return <CourseCreate editMode initialData={course} />;
}
