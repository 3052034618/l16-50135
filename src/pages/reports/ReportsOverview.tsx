import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, Cell,
} from 'recharts';
import {
  Users, CheckCircle, Award, Clock, Download, TrendingUp, Filter,
  ChevronDown, ChevronUp, ArrowRight,
} from 'lucide-react';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Select, { SelectOption } from '@/components/ui/Select';
import Input from '@/components/ui/Input';
import Table, { TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import { useStatsStore } from '@/stores/statsStore';
import { useCourseStore } from '@/stores/courseStore';
import { useLearningStore } from '@/stores/learningStore';
import { departments } from '@/mocks/departments';
import type { DepartmentStats, KpiData } from '@/types';
import { cn } from '@/lib/utils';

type TimeRange = 'quarter' | 'month' | 'custom';
type SortField = 'departmentName' | 'totalEmployees' | 'completedCourses' | 'inProgressCourses' | 'notStarted' | 'completionRate' | 'passRate' | 'overdueCourses';
type SortOrder = 'asc' | 'desc';

const COLORS = ['#0f766e', '#14b8a6', '#5eead4', '#99f6e4', '#0ea5e9', '#6366f1'];

export default function ReportsOverview() {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState<TimeRange>('quarter');
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [sortField, setSortField] = useState<SortField>('completionRate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const kpiData = useStatsStore((s) => s.getKpiData());
  const departmentStats = useStatsStore((s) => s.getDepartmentStats());
  const monthlyTrend = useStatsStore((s) => s.getMonthlyTrend(6));
  const courseStats = useStatsStore((s) => s.getCourseStats());
  const progressList = useLearningStore((s) => s.progressList);

  const departmentOptions: SelectOption[] = departments.map((d) => ({
    value: d.id,
    label: d.name,
  }));

  const computedKpi: KpiData = useMemo(() => {
    let totalTrainingCount = 0;
    let totalStudyMinutes = 0;
    progressList.forEach((p) => {
      totalTrainingCount++;
      totalStudyMinutes += p.totalStudyMinutes;
    });
    const avgStudyHours = totalTrainingCount > 0 ? Math.round((totalStudyMinutes / totalTrainingCount) / 60 * 10) / 10 : 0;

    return {
      ...kpiData,
      totalEmployees: totalTrainingCount,
      totalCertificates: avgStudyHours,
    };
  }, [kpiData, progressList]);

  const filteredDeptStats = useMemo(() => {
    let data = departmentStats.map((stat) => {
      const deptProgress = progressList.filter((p) => {
        const user = departments.find((d) => d.id === stat.departmentId);
        return user && p.userId;
      });
      const assigned = deptProgress.length;
      const completed = deptProgress.filter((p) => p.status === 'completed').length;
      const inProgress = deptProgress.filter((p) => p.status === 'in_progress').length;
      const notStarted = deptProgress.filter((p) => p.status === 'not_started').length;
      return {
        ...stat,
        assignedCourses: assigned,
        completedCourses: completed,
        inProgressCourses: inProgress,
        notStarted,
      };
    });

    if (selectedDepartments.length > 0) {
      data = data.filter((s) => selectedDepartments.includes(s.departmentId));
    }

    const sorted = [...data].sort((a, b) => {
      let av: string | number = 0;
      let bv: string | number = 0;
      switch (sortField) {
        case 'departmentName':
          av = a.departmentName;
          bv = b.departmentName;
          break;
        case 'totalEmployees':
          av = a.totalEmployees;
          bv = b.totalEmployees;
          break;
        case 'completedCourses':
          av = a.completedCourses;
          bv = b.completedCourses;
          break;
        case 'inProgressCourses':
          av = a.inProgressCourses;
          bv = b.inProgressCourses;
          break;
        case 'notStarted':
          av = a.notStarted;
          bv = b.notStarted;
          break;
        case 'completionRate':
          av = a.completionRate;
          bv = b.completionRate;
          break;
        case 'passRate':
          av = a.passRate;
          bv = b.passRate;
          break;
        case 'overdueCourses':
          av = a.overdueCourses;
          bv = b.overdueCourses;
          break;
      }
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortOrder === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortOrder === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });

    return sorted as (DepartmentStats & { notStarted: number })[];
  }, [departmentStats, selectedDepartments, sortField, sortOrder, progressList]);

  const courseRankingData = useMemo(() => {
    return courseStats
      .filter((c) => c.totalAssigned > 0)
      .map((c) => ({
        courseId: c.courseId,
        courseTitle: c.courseTitle.length > 15 ? c.courseTitle.slice(0, 15) + '...' : c.courseTitle,
        fullTitle: c.courseTitle,
        completionRate: c.totalAssigned > 0 ? Math.round((c.completed / c.totalAssigned) * 100) : 0,
      }))
      .sort((a, b) => b.completionRate - a.completionRate)
      .slice(0, 10);
  }, [courseStats]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const sortIcon = (field: SortField) => {
    if (sortField !== field) return <ChevronDown className="w-3 h-3 opacity-40" />;
    return sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 text-primary-600" /> : <ChevronDown className="w-3 h-3 text-primary-600" />;
  };

  const getRateColor = (rate: number) => {
    if (rate >= 80) return 'text-green-600';
    if (rate >= 60) return 'text-amber-600';
    return 'text-red-600';
  };

  const handleExport = () => {
    alert('导出Excel功能：此处可集成 xlsx 库导出部门明细数据');
  };

  const kpiCards = [
    {
      title: '总培训人次',
      value: computedKpi.totalEmployees,
      unit: '人次',
      icon: <Users className="w-5 h-5" />,
      bgColor: 'bg-gradient-to-br from-teal-500 to-teal-600',
      trend: '+12.5%',
      trendPositive: true,
    },
    {
      title: '平均完成率',
      value: computedKpi.avgCompletionRate,
      unit: '%',
      icon: <CheckCircle className="w-5 h-5" />,
      bgColor: 'bg-gradient-to-br from-green-500 to-green-600',
      trend: '+3.2%',
      trendPositive: true,
    },
    {
      title: '平均通过率',
      value: computedKpi.avgPassRate,
      unit: '%',
      icon: <Award className="w-5 h-5" />,
      bgColor: 'bg-gradient-to-br from-sky-500 to-sky-600',
      trend: '+1.8%',
      trendPositive: true,
    },
    {
      title: '平均学习时长',
      value: computedKpi.totalCertificates,
      unit: '小时',
      icon: <Clock className="w-5 h-5" />,
      bgColor: 'bg-gradient-to-br from-violet-500 to-violet-600',
      trend: '-0.5%',
      trendPositive: false,
    },
  ];

  return (
    <PageContainer
      title="统计报表总览"
      description="全面了解公司培训数据，洞察学习趋势与部门表现"
    >
      <Card className="mb-6">
        <CardContent>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">时间范围：</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant={timeRange === 'quarter' ? 'primary' : 'ghost'}
                onClick={() => setTimeRange('quarter')}
                className={timeRange !== 'quarter' ? 'border border-gray-200' : ''}
              >
                季度
              </Button>
              <Button
                size="sm"
                variant={timeRange === 'month' ? 'primary' : 'ghost'}
                onClick={() => setTimeRange('month')}
                className={timeRange !== 'month' ? 'border border-gray-200' : ''}
              >
                月度
              </Button>
              <Button
                size="sm"
                variant={timeRange === 'custom' ? 'primary' : 'ghost'}
                onClick={() => setTimeRange('custom')}
                className={timeRange !== 'custom' ? 'border border-gray-200' : ''}
              >
                自定义
              </Button>
            </div>
            {timeRange === 'custom' && (
              <div className="flex items-center gap-2">
                <Input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="w-44"
                />
                <span className="text-gray-400">至</span>
                <Input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="w-44"
                />
              </div>
            )}
            <div className="w-72">
              <Select
                multiple
                searchable
                options={departmentOptions}
                value={selectedDepartments}
                onChange={(v) => setSelectedDepartments(v as string[])}
                placeholder="选择部门（可多选）"
              />
            </div>
            <div className="ml-auto">
              <Button leftIcon={<Download className="w-4 h-4" />} onClick={handleExport}>
                导出Excel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        {kpiCards.map((card, idx) => (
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
                <div className="flex items-center gap-1 mt-1">
                  <TrendingUp className={cn('w-3 h-3', card.trendPositive ? 'text-green-500' : 'text-red-500')} />
                  <span className={cn('text-xs', card.trendPositive ? 'text-green-600' : 'text-red-600')}>
                    {card.trend} 环比
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-teal-600" />
              月度培训趋势
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrend} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    }}
                  />
                  <Legend wrapperStyle={{ paddingTop: 10 }} />
                  <Line
                    type="monotone"
                    dataKey="completions"
                    name="完成课程"
                    stroke="#0f766e"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#0f766e' }}
                    activeDot={{ r: 7 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="certificatesIssued"
                    name="颁发证书"
                    stroke="#14b8a6"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#14b8a6' }}
                    activeDot={{ r: 7 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="examsTaken"
                    name="参加考试"
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#6366f1' }}
                    activeDot={{ r: 7 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-sky-600" />
              部门完成率对比
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={departmentStats}
                  margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
                  barSize={32}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="departmentName" tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    }}
                    formatter={(value: number) => [`${value}%`, '完成率']}
                  />
                  <Bar dataKey="completionRate" name="完成率" radius={[8, 8, 0, 0]}>
                    {departmentStats.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            课程完成率排行榜 TOP 10
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={courseRankingData}
                layout="vertical"
                margin={{ top: 10, right: 40, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <YAxis
                  dataKey="courseTitle"
                  type="category"
                  width={130}
                  tick={{ fill: '#374151', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                  formatter={(value: number, name: string, props: { payload: { fullTitle?: string } }) => [
                    `${value}%`,
                    props.payload.fullTitle || name,
                  ]}
                />
                <Bar dataKey="completionRate" name="完成率" radius={[0, 8, 8, 0]}>
                  {courseRankingData.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-primary-600" />
            部门明细数据
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            rightIcon={<ArrowRight className="w-4 h-4" />}
            onClick={() => navigate('/reports/department')}
          >
            查看详情
          </Button>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table hoverable striped>
            <TableHeader>
              <TableRow>
                <TableHead onClick={() => handleSort('departmentName')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">部门名称 {sortIcon('departmentName')}</div>
                </TableHead>
                <TableHead onClick={() => handleSort('totalEmployees')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">人数 {sortIcon('totalEmployees')}</div>
                </TableHead>
                <TableHead onClick={() => handleSort('completedCourses')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">已完成 {sortIcon('completedCourses')}</div>
                </TableHead>
                <TableHead onClick={() => handleSort('inProgressCourses')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">进行中 {sortIcon('inProgressCourses')}</div>
                </TableHead>
                <TableHead onClick={() => handleSort('notStarted')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">未开始 {sortIcon('notStarted')}</div>
                </TableHead>
                <TableHead onClick={() => handleSort('completionRate')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">完成率 {sortIcon('completionRate')}</div>
                </TableHead>
                <TableHead onClick={() => handleSort('passRate')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">通过率 {sortIcon('passRate')}</div>
                </TableHead>
                <TableHead onClick={() => handleSort('overdueCourses')} className="cursor-pointer select-none">
                  <div className="flex items-center gap-1">逾期数 {sortIcon('overdueCourses')}</div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDeptStats.map((stat) => (
                <TableRow key={stat.departmentId}>
                  <TableCell className="font-medium text-gray-900">{stat.departmentName}</TableCell>
                  <TableCell>{stat.totalEmployees}</TableCell>
                  <TableCell>
                    <Badge variant="success" size="sm">{stat.completedCourses}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="primary" size="sm">{stat.inProgressCourses}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="default" size="sm">{stat.notStarted}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className={cn('font-semibold', getRateColor(stat.completionRate))}>
                      {stat.completionRate}%
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={cn('font-semibold', getRateColor(stat.passRate))}>
                      {stat.passRate}%
                    </span>
                  </TableCell>
                  <TableCell>
                    {stat.overdueCourses > 0 ? (
                      <Badge variant="danger" size="sm">{stat.overdueCourses}</Badge>
                    ) : (
                      <span className="text-gray-400">-</span>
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
