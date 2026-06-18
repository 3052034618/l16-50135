import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, FilterX } from 'lucide-react';
import { useCourseStore } from '@/stores/courseStore';
import { departments } from '@/mocks/departments';
import type { CourseType, CourseStatus } from '@/types/course';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardContent } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import CourseCard from '@/components/common/CourseCard';
import Empty from '@/components/Empty';

const typeOptions = [
  { value: '', label: '全部类型' },
  { value: 'compliance', label: '合规培训' },
  { value: 'skill', label: '技能培训' },
  { value: 'onboarding', label: '入职培训' },
  { value: 'management', label: '管理培训' },
];

const statusOptions = [
  { value: '', label: '全部状态' },
  { value: 'draft', label: '草稿' },
  { value: 'published', label: '已发布' },
  { value: 'archived', label: '已归档' },
];

export default function CourseList() {
  const navigate = useNavigate();
  const {
    filters,
    setFilters,
    resetFilters,
    getFilteredCourses,
    deleteCourse,
  } = useCourseStore();

  const courses = getFilteredCourses();

  const departmentOptions = [
    { value: '', label: '全部部门' },
    ...departments.map((d) => ({ value: d.id, label: d.name })),
  ];

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({ keyword: e.target.value });
  };

  const handleTypeChange = (value: string | string[]) => {
    setFilters({ type: (value as string) as CourseType | undefined });
  };

  const handleStatusChange = (value: string | string[]) => {
    setFilters({ status: (value as string) as CourseStatus | undefined });
  };

  const handleDepartmentChange = (value: string | string[]) => {
    setFilters({
      departmentId: value as string ? (value as string) : undefined,
    });
  };

  const handleReset = () => {
    resetFilters();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('确定要删除这个课程吗？此操作不可恢复。')) {
      const success = deleteCourse(id);
      if (success) {
        alert('课程删除成功');
      }
    }
  };

  const hasActiveFilters =
    filters.keyword || filters.type || filters.status || filters.departmentId;

  return (
    <PageContainer
      title="课程管理"
      description="管理企业培训课程，创建、编辑、发布和归档课程内容"
      headerExtra={
        <Button
          size="lg"
          leftIcon={<Plus className="w-5 h-5" />}
          onClick={() => navigate('/courses/create')}
        >
          创建课程
        </Button>
      }
    >
      <Card shadow="sm" className="mb-6">
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Input
              placeholder="搜索课程名称、分类..."
              value={filters.keyword || ''}
              onChange={handleSearchChange}
              leftIcon={<Search className="w-4 h-4" />}
            />
            <Select
              options={typeOptions}
              value={filters.type || ''}
              onChange={handleTypeChange}
              placeholder="选择课程类型"
              searchable
            />
            <Select
              options={statusOptions}
              value={filters.status || ''}
              onChange={handleStatusChange}
              placeholder="选择课程状态"
              searchable
            />
            <Select
              options={departmentOptions}
              value={filters.departmentId || ''}
              onChange={handleDepartmentChange}
              placeholder="选择适用部门"
              searchable
            />
          </div>
          {hasActiveFilters && (
            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                {filters.keyword && (
                  <Badge variant="primary" size="sm">
                    关键词: {filters.keyword}
                  </Badge>
                )}
                {filters.type && (
                  <Badge variant="info" size="sm">
                    类型: {typeOptions.find((o) => o.value === filters.type)?.label}
                  </Badge>
                )}
                {filters.status && (
                  <Badge variant="success" size="sm">
                    状态: {statusOptions.find((o) => o.value === filters.status)?.label}
                  </Badge>
                )}
                {filters.departmentId && (
                  <Badge variant="warning" size="sm">
                    部门: {departments.find((d) => d.id === filters.departmentId)?.name}
                  </Badge>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<FilterX className="w-4 h-4" />}
                onClick={handleReset}
              >
                清除筛选
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-gray-600">
          共找到 <span className="font-semibold text-gray-900">{courses.length}</span> 个课程
        </div>
      </div>

      {courses.length === 0 ? (
        <Card shadow="sm">
          <CardContent>
            <Empty title="暂无课程" description="点击右上角创建课程开始" />
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </PageContainer>
  );
}
