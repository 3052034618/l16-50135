import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, CheckCircle, Clock, AlertTriangle, Search, ChevronDown, ChevronUp,
  UserCircle, ArrowRight, Building2, BookOpen,
} from 'lucide-react';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Select, { SelectOption } from '@/components/ui/Select';
import Input from '@/components/ui/Input';
import Table, { TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import { useStatsStore } from '@/stores/statsStore';
import { useLearningStore } from '@/stores/learningStore';
import { useCourseStore } from '@/stores/courseStore';
import { departments } from '@/mocks/departments';
import { users } from '@/mocks/users';
import { cn } from '@/lib/utils';

interface EmployeeRow {
  userId: string;
  name: string;
  position: string;
  avatar?: string;
  assignedCourses: number;
  completedCount: number;
  inProgressCount: number;
  overdueCount: number;
  lastStudyTime?: string;
}

export default function DepartmentReports() {
  const navigate = useNavigate();
  const [selectedDept, setSelectedDept] = useState<string>('dept-001');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<keyof EmployeeRow>('completedCount');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const departmentStats = useStatsStore((s) => s.getDepartmentStats());
  const progressList = useLearningStore((s) => s.progressList);
  const courses = useCourseStore((s) => s.courses);

  const departmentOptions: SelectOption[] = departments.map((d) => ({
    value: d.id,
    label: d.name,
  }));

  const currentDeptStats = departmentStats.find((d) => d.departmentId === selectedDept);
  const currentDept = departments.find((d) => d.id === selectedDept);

  const employeeData: EmployeeRow[] = useMemo(() => {
    const deptUsers = users.filter((u) => u.departmentId === selectedDept);
    const now = new Date();

    return deptUsers.map((user) => {
      const userProgress = progressList.filter((p) => p.userId === user.id);
      const completedCount = userProgress.filter((p) => p.status === 'completed').length;
      const inProgressCount = userProgress.filter((p) => p.status === 'in_progress').length;
      const overdueCount = userProgress.filter((p) => {
        if (p.status === 'completed') return false;
        if (!p.deadline) return false;
        return new Date(p.deadline) < now;
      }).length;

      const sortedProgress = [...userProgress].sort((a, b) => {
        const at = a.lastStudyTime ? new Date(a.lastStudyTime).getTime() : 0;
        const bt = b.lastStudyTime ? new Date(b.lastStudyTime).getTime() : 0;
        return bt - at;
      });
      const lastStudyTime = sortedProgress[0]?.lastStudyTime;

      return {
        userId: user.id,
        name: user.name,
        position: user.position,
        avatar: user.avatar,
        assignedCourses: userProgress.length,
        completedCount,
        inProgressCount,
        overdueCount,
        lastStudyTime,
      };
    });
  }, [selectedDept, progressList]);

  const filteredEmployees = useMemo(() => {
    let data = employeeData;
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      data = data.filter((e) =>
        e.name.toLowerCase().includes(term) ||
        e.position.toLowerCase().includes(term)
      );
    }
    const sorted = [...data].sort((a, b) => {
      const av = a[sortField];
      const bv = b[sortField];
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortOrder === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortOrder === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
    return sorted;
  }, [employeeData, searchTerm, sortField, sortOrder]);

  const handleSort = (field: keyof EmployeeRow) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const sortIcon = (field: keyof EmployeeRow) => {
    if (sortField !== field) return <ChevronDown className="w-3 h-3 opacity-40" />;
    return sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-primary-600" /> : <ChevronDown className="w-3 h-3 text-primary-600" />;
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const statCards = currentDeptStats ? [
    {
      title: '部门人数',
      value: currentDeptStats.totalEmployees,
      unit: '人',
      icon: <Users className="w-5 h-5" />,
      bgColor: 'bg-gradient-to-br from-sky-500 to-sky-600',
    },
    {
      title: '已完成课程',
      value: currentDeptStats.completedCourses,
      unit: '门次',
      icon: <CheckCircle className="w-5 h-5" />,
      bgColor: 'bg-gradient-to-br from-green-500 to-green-600',
    },
    {
      title: '进行中课程',
      value: currentDeptStats.inProgressCourses,
      unit: '门次',
      icon: <Clock className="w-5 h-5" />,
      bgColor: 'bg-gradient-to-br from-amber-500 to-amber-600',
    },
    {
      title: '逾期课程',
      value: currentDeptStats.overdueCourses,
      unit: '门次',
      icon: <AlertTriangle className="w-5 h-5" />,
      bgColor: 'bg-gradient-to-br from-red-500 to-red-600',
    },
  ] : [];

  return (
    <PageContainer
      title="部门报表详情"
      description="深入查看各部门人员培训完成情况与学习进度"
      backTo="/reports"
    >
      <Card className="mb-6">
        <CardContent>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">选择部门：</span>
            </div>
            <div className="w-72">
              <Select
                options={departmentOptions}
                value={selectedDept}
                onChange={(v) => setSelectedDept(v as string)}
                placeholder="请选择部门"
              />
            </div>
            {currentDept && (
              <div className="text-sm text-gray-500">
                部门描述：<span className="text-gray-700">{currentDept.description}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        {statCards.map((card, idx) => (
          <Card key={idx} hoverable className="overflow-hidden">
            <CardContent className="flex items-center gap-4">
              <div className={cn('w-12 h-12 rounded-xl text-white flex items-center justify-center shrink-0', card.bgColor)}>
                {card.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-500 mb-1">{card.title}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold text-gray-900">{card.value}</span>
                  <span className="text-sm text-gray-500">{card.unit}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {currentDeptStats && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckCircle className="w-4 h-4 text-green-600" />
                培训完成率
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center py-4">
                <div className="relative w-40 h-40">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      fill="none"
                      stroke="#e5e7eb"
                      strokeWidth="12"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={`${currentDeptStats.completionRate * 4.4} 440`}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold text-gray-900">{currentDeptStats.completionRate}%</span>
                    <span className="text-sm text-gray-500 mt-1">完成率</span>
                  </div>
                </div>
                <div className="mt-6 w-full space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">考试通过率</span>
                    <span className="font-semibold text-sky-600">{currentDeptStats.passRate}%</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-sky-400 to-sky-600 rounded-full transition-all"
                      style={{ width: `${currentDeptStats.passRate}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-sm pt-2">
                    <span className="text-gray-600">平均成绩</span>
                    <span className="font-semibold text-violet-600">{currentDeptStats.avgScore}分</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BookOpen className="w-4 h-4 text-teal-600" />
                部门课程分配情况
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(() => {
                  const deptUserIds = users.filter((u) => u.departmentId === selectedDept).map((u) => u.id);
                  const courseProgressMap = new Map<string, { assigned: number; completed: number; inProgress: number; notStarted: number }>();

                  progressList.forEach((p) => {
                    if (!deptUserIds.includes(p.userId)) return;
                    const courseId = p.courseId;
                    if (!courseProgressMap.has(courseId)) {
                      courseProgressMap.set(courseId, { assigned: 0, completed: 0, inProgress: 0, notStarted: 0 });
                    }
                    const stats = courseProgressMap.get(courseId)!;
                    stats.assigned++;
                    if (p.status === 'completed') stats.completed++;
                    else if (p.status === 'in_progress') stats.inProgress++;
                    else stats.notStarted++;
                  });

                  const courseArr = Array.from(courseProgressMap.entries()).slice(0, 5);

                  return courseArr.map(([courseId, stats]) => {
                    const course = courses.find((c) => c.id === courseId);
                    const completion = stats.assigned > 0 ? Math.round((stats.completed / stats.assigned) * 100) : 0;
                    return (
                      <div key={courseId} className="group">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-800 group-hover:text-primary-600 transition-colors cursor-pointer">
                            {course?.title || courseId}
                          </span>
                          <span className="text-sm font-semibold text-gray-700">{completion}%</span>
                        </div>
                        <div className="flex gap-1">
                          <div
                            className="h-2 bg-green-500 rounded-l-full transition-all"
                            style={{ width: `${stats.completed / stats.assigned * 100}%` }}
                            title={`已完成 ${stats.completed}`}
                          />
                          <div
                            className="h-2 bg-amber-400 transition-all"
                            style={{ width: `${stats.inProgress / stats.assigned * 100}%` }}
                            title={`进行中 ${stats.inProgress}`}
                          />
                          <div
                            className="h-2 bg-gray-300 rounded-r-full transition-all"
                            style={{ width: `${stats.notStarted / stats.assigned * 100}%` }}
                            title={`未开始 ${stats.notStarted}`}
                          />
                        </div>
                        <div className="flex gap-4 mt-1 text-xs text-gray-500">
                          <span>已完成: {stats.completed}</span>
                          <span>进行中: {stats.inProgress}</span>
                          <span>未开始: {stats.notStarted}</span>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
          <CardTitle className="flex items-center gap-2">
            <UserCircle className="w-5 h-5 text-primary-600" />
            人员完成情况
          </CardTitle>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="flex-1 md:w-72 md:flex-none">
              <Input
                placeholder="搜索姓名/职位..."
                leftIcon={<Search className="w-4 h-4" />}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table hoverable striped>
            <TableHeader>
              <TableRow>
                <TableHead>员工</TableHead>
                <TableHead>职位</TableHead>
                <TableHead onClick={() => handleSort('assignedCourses')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">分配课程 {sortIcon('assignedCourses')}</div>
                </TableHead>
                <TableHead onClick={() => handleSort('completedCount')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">完成数 {sortIcon('completedCount')}</div>
                </TableHead>
                <TableHead onClick={() => handleSort('inProgressCount')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">进行中 {sortIcon('inProgressCount')}</div>
                </TableHead>
                <TableHead onClick={() => handleSort('overdueCount')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">逾期数 {sortIcon('overdueCount')}</div>
                </TableHead>
                <TableHead onClick={() => handleSort('lastStudyTime')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">最后学习时间 {sortIcon('lastStudyTime')}</div>
                </TableHead>
                <TableHead>操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployees.map((emp) => {
                const completionRate = emp.assignedCourses > 0 ? Math.round((emp.completedCount / emp.assignedCourses) * 100) : 0;
                return (
                  <TableRow key={emp.userId}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar name={emp.name} size="sm" src={emp.avatar} />
                        <span className="font-medium text-gray-900">{emp.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-600">{emp.position}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{emp.assignedCourses}</span>
                        <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={cn('h-full rounded-full transition-all',
                              completionRate >= 80 ? 'bg-green-500' :
                              completionRate >= 60 ? 'bg-amber-500' : 'bg-red-500'
                            )}
                            style={{ width: `${completionRate}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="success" size="sm">{emp.completedCount}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="primary" size="sm">{emp.inProgressCount}</Badge>
                    </TableCell>
                    <TableCell>
                      {emp.overdueCount > 0 ? (
                        <Badge variant="danger" size="sm">{emp.overdueCount}</Badge>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-gray-600">{formatDate(emp.lastStudyTime)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        rightIcon={<ArrowRight className="w-4 h-4" />}
                        onClick={() => navigate(`/employees`)}
                      >
                        查看详情
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
