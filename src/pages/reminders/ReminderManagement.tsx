import { useState, useMemo } from 'react';
import {
  AlertTriangle, Send, Download, Filter, Bell, History, CheckCircle,
  Clock, Calendar, User, Building2, BookOpen, Search, ChevronDown,
} from 'lucide-react';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Select, { SelectOption } from '@/components/ui/Select';
import Input from '@/components/ui/Input';
import Table, { TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import Modal, { ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import Tabs, { TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { useLearningStore } from '@/stores/learningStore';
import { useCourseStore } from '@/stores/courseStore';
import { useNotificationStore } from '@/stores/notificationStore';
import { users } from '@/mocks/users';
import { departments } from '@/mocks/departments';
import { cn } from '@/lib/utils';

interface OverdueRow {
  progressId: string;
  userId: string;
  userName: string;
  departmentName: string;
  courseId: string;
  courseTitle: string;
  deadline: string;
  overdueDays: number;
  reminderCount: number;
  status: 'first' | 'second' | 'urgent';
}

interface ReminderHistoryItem {
  id: string;
  userId: string;
  userName: string;
  courseId: string;
  courseTitle: string;
  deadline: string;
  sentAt: string;
  type: 'first' | 'second' | 'urgent';
  channel: 'system' | 'email';
  status: 'sent' | 'read';
}

export default function ReminderManagement() {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [overdueFilter, setOverdueFilter] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('overdue');
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [currentReminder, setCurrentReminder] = useState<{ progressId: string; type: 'first' | 'second' | 'urgent' } | null>(null);
  const [batchConfirmOpen, setBatchConfirmOpen] = useState(false);
  const [reminderHistory, setReminderHistory] = useState<ReminderHistoryItem[]>([]);

  const overdueProgress = useLearningStore((s) => s.getOverdueProgress());
  const courses = useCourseStore((s) => s.courses);
  const sendReminder = useNotificationStore((s) => s.sendReminder);

  const overdueList: OverdueRow[] = useMemo(() => {
    const now = new Date();
    return overdueProgress.map((p) => {
      const user = users.find((u) => u.id === p.userId);
      const dept = departments.find((d) => d.id === user?.departmentId);
      const course = courses.find((c) => c.id === p.courseId);
      const deadlineDate = p.deadline ? new Date(p.deadline) : now;
      const overdueDays = Math.max(1, Math.floor((now.getTime() - deadlineDate.getTime()) / (1000 * 60 * 60 * 24)));

      let status: 'first' | 'second' | 'urgent' = 'first';
      let reminderCount = 0;
      if (overdueDays > 14) {
        status = 'urgent';
        reminderCount = 2;
      } else if (overdueDays > 7) {
        status = 'second';
        reminderCount = 1;
      }

      return {
        progressId: p.id,
        userId: p.userId,
        userName: user?.name || '未知',
        departmentName: dept?.name || '-',
        courseId: p.courseId,
        courseTitle: course?.title || '未知课程',
        deadline: p.deadline || '-',
        overdueDays,
        reminderCount,
        status,
      };
    });
  }, [overdueProgress, courses]);

  const filteredOverdueList = useMemo(() => {
    let data = overdueList;
    if (overdueFilter) {
      const days = parseInt(overdueFilter);
      if (days === 1) data = data.filter((d) => d.overdueDays >= 1 && d.overdueDays <= 7);
      else if (days === 2) data = data.filter((d) => d.overdueDays > 7 && d.overdueDays <= 14);
      else if (days === 3) data = data.filter((d) => d.overdueDays > 14);
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      data = data.filter((d) =>
        d.userName.toLowerCase().includes(term) ||
        d.courseTitle.toLowerCase().includes(term) ||
        d.departmentName.toLowerCase().includes(term)
      );
    }
    return data;
  }, [overdueList, overdueFilter, searchTerm]);

  const mockHistory: ReminderHistoryItem[] = useMemo(() => [
    {
      id: 'h-001',
      userId: 'user-020',
      userName: '尤出纳',
      courseId: 'course-001',
      courseTitle: '安全生产培训',
      deadline: '2025-12-31',
      sentAt: '2026-06-10T09:00:00Z',
      type: 'urgent',
      channel: 'system',
      status: 'read',
    },
    {
      id: 'h-002',
      userId: 'user-013',
      userName: '卫测试',
      courseId: 'course-004',
      courseTitle: '反商业贿赂与廉洁从业',
      deadline: '2026-09-30',
      sentAt: '2026-06-14T09:00:00Z',
      type: 'first',
      channel: 'system',
      status: 'sent',
    },
    {
      id: 'h-003',
      userId: 'user-020',
      userName: '尤出纳',
      courseId: 'course-001',
      courseTitle: '安全生产培训',
      deadline: '2025-12-31',
      sentAt: '2026-06-05T09:00:00Z',
      type: 'second',
      channel: 'email',
      status: 'read',
    },
    {
      id: 'h-004',
      userId: 'user-022',
      userName: '何客服',
      courseId: 'course-001',
      courseTitle: '安全生产培训',
      deadline: '2026-12-31',
      sentAt: '2026-06-17T09:00:00Z',
      type: 'first',
      channel: 'system',
      status: 'sent',
    },
  ], []);

  const allSelected = filteredOverdueList.length > 0 && selectedIds.length === filteredOverdueList.length;
  const someSelected = selectedIds.length > 0 && selectedIds.length < filteredOverdueList.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredOverdueList.map((r) => r.progressId));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const getStatusBadge = (status: OverdueRow['status']) => {
    switch (status) {
      case 'urgent':
        return <Badge variant="danger" size="sm">紧急</Badge>;
      case 'second':
        return <Badge variant="warning" size="sm">二次催学</Badge>;
      default:
        return <Badge variant="info" size="sm">首次催学</Badge>;
    }
  };

  const getReminderTypeLabel = (type: 'first' | 'second' | 'urgent') => {
    switch (type) {
      case 'urgent': return '紧急催学';
      case 'second': return '二次催学';
      default: return '首次催学';
    }
  };

  const getNextReminderType = (current: OverdueRow['status']): 'first' | 'second' | 'urgent' => {
    if (current === 'first') return 'second';
    if (current === 'second') return 'urgent';
    return 'urgent';
  };

  const handleSingleReminder = (row: OverdueRow) => {
    const nextType = getNextReminderType(row.status);
    setCurrentReminder({ progressId: row.progressId, type: nextType });
    setConfirmModalOpen(true);
  };

  const confirmSingleReminder = () => {
    if (!currentReminder) return;
    const row = overdueList.find((r) => r.progressId === currentReminder.progressId);
    if (row) {
      sendReminder([row.userId], row.courseId, currentReminder.type);
      const newHistory: ReminderHistoryItem = {
        id: `h-${Date.now()}`,
        userId: row.userId,
        userName: row.userName,
        courseId: row.courseId,
        courseTitle: row.courseTitle,
        deadline: row.deadline,
        sentAt: new Date().toISOString(),
        type: currentReminder.type,
        channel: 'system',
        status: 'sent',
      };
      setReminderHistory((prev) => [newHistory, ...prev]);
    }
    setConfirmModalOpen(false);
    setCurrentReminder(null);
  };

  const handleBatchReminder = () => {
    setBatchConfirmOpen(true);
  };

  const confirmBatchReminder = () => {
    const rows = overdueList.filter((r) => selectedIds.includes(r.progressId));
    rows.forEach((row) => {
      const type = getNextReminderType(row.status);
      sendReminder([row.userId], row.courseId, type);
    });
    setBatchConfirmOpen(false);
    setSelectedIds([]);
  };

  const handleExport = () => {
    alert('导出催学列表功能');
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  const formatDateTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const overdueFilterOptions: SelectOption[] = [
    { value: '', label: '全部逾期' },
    { value: '1', label: '逾期1-7天' },
    { value: '2', label: '逾期8-14天' },
    { value: '3', label: '逾期15天以上' },
  ];

  return (
    <PageContainer
      title="催学管理"
      description="管理逾期课程催学通知，跟踪催学记录"
    >
      <Tabs defaultValue="overdue" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overdue">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              逾期人员
              <Badge variant="danger" size="sm" className="ml-1">{overdueList.length}</Badge>
            </div>
          </TabsTrigger>
          <TabsTrigger value="history">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4" />
              催学历史
              <Badge variant="default" size="sm" className="ml-1">{mockHistory.length + reminderHistory.length}</Badge>
            </div>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overdue">
          <Card className="mb-4">
            <CardContent>
              <div className="flex flex-wrap items-center gap-4">
                <div className="w-64">
                  <Input
                    placeholder="搜索姓名/课程/部门..."
                    leftIcon={<Search className="w-4 h-4" />}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="w-56">
                  <Select
                    options={overdueFilterOptions}
                    value={overdueFilter}
                    onChange={(v) => setOverdueFilter(v as string)}
                  />
                </div>
                <div className="ml-auto flex items-center gap-3">
                  {someSelected || allSelected ? (
                    <div className="text-sm text-gray-600">
                      已选择 <span className="font-semibold text-primary-600">{selectedIds.length}</span> 项
                    </div>
                  ) : null}
                  <Button
                    variant="warning"
                    leftIcon={<Send className="w-4 h-4" />}
                    disabled={selectedIds.length === 0}
                    onClick={handleBatchReminder}
                  >
                    批量催学
                  </Button>
                  <Button
                    variant="ghost"
                    leftIcon={<Download className="w-4 h-4" />}
                    className="border border-gray-200"
                    onClick={handleExport}
                  >
                    导出列表
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="px-0 pb-0">
              <Table hoverable striped>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        ref={(el) => {
                          if (el) el.indeterminate = someSelected;
                        }}
                        onChange={toggleSelectAll}
                        className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                    </TableHead>
                    <TableHead>姓名</TableHead>
                    <TableHead>部门</TableHead>
                    <TableHead>课程名</TableHead>
                    <TableHead>截止日期</TableHead>
                    <TableHead>逾期天数</TableHead>
                    <TableHead>已催次数</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOverdueList.map((row) => (
                    <TableRow key={row.progressId}>
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(row.progressId)}
                          onChange={() => toggleSelect(row.progressId)}
                          className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar name={row.userName} size="sm" />
                          <span className="font-medium text-gray-900">{row.userName}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <Building2 className="w-3.5 h-3.5" />
                          {row.departmentName}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-gray-800 max-w-xs truncate">
                          <BookOpen className="w-3.5 h-3.5 shrink-0 text-teal-500" />
                          <span className="truncate" title={row.courseTitle}>{row.courseTitle}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <Calendar className="w-3.5 h-3.5" />
                          {row.deadline}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={cn(
                          'font-semibold',
                          row.overdueDays > 14 ? 'text-red-600' :
                          row.overdueDays > 7 ? 'text-amber-600' : 'text-orange-500'
                        )}>
                          {row.overdueDays}天
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: Math.min(row.reminderCount, 3) }).map((_, i) => (
                            <Bell key={i} className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          ))}
                          {row.reminderCount === 0 && (
                            <span className="text-gray-400">0</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(row.status)}</TableCell>
                      <TableCell>
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<Send className="w-3.5 h-3.5" />}
                          onClick={() => handleSingleReminder(row)}
                        >
                          {getReminderTypeLabel(getNextReminderType(row.status))}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardContent className="px-0 pb-0">
              <Table hoverable striped>
                <TableHeader>
                  <TableRow>
                    <TableHead>员工</TableHead>
                    <TableHead>部门</TableHead>
                    <TableHead>课程</TableHead>
                    <TableHead>截止日期</TableHead>
                    <TableHead>催学类型</TableHead>
                    <TableHead>发送方式</TableHead>
                    <TableHead>发送时间</TableHead>
                    <TableHead>状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...reminderHistory, ...mockHistory].map((h) => {
                    const user = users.find((u) => u.id === h.userId);
                    const dept = departments.find((d) => d.id === user?.departmentId);
                    return (
                      <TableRow key={h.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar name={h.userName} size="sm" />
                            <span className="font-medium text-gray-900">{h.userName}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-600">{dept?.name || '-'}</TableCell>
                        <TableCell className="text-gray-800 max-w-xs truncate" title={h.courseTitle}>
                          {h.courseTitle}
                        </TableCell>
                        <TableCell className="text-gray-600">{h.deadline}</TableCell>
                        <TableCell>
                          {h.type === 'urgent' ? (
                            <Badge variant="danger" size="sm">{getReminderTypeLabel(h.type)}</Badge>
                          ) : h.type === 'second' ? (
                            <Badge variant="warning" size="sm">{getReminderTypeLabel(h.type)}</Badge>
                          ) : (
                            <Badge variant="info" size="sm">{getReminderTypeLabel(h.type)}</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="default" size="sm">
                            {h.channel === 'email' ? '邮件' : '系统消息'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-gray-600">{formatDateTime(h.sentAt)}</TableCell>
                        <TableCell>
                          {h.status === 'read' ? (
                            <Badge variant="success" size="sm" dot>已读</Badge>
                          ) : (
                            <Badge variant="info" size="sm" dot>已发送</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Modal open={confirmModalOpen} onClose={() => setConfirmModalOpen(false)}>
        <ModalHeader onClose={() => setConfirmModalOpen(false)}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
              <Bell className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">确认发送催学通知</h3>
              <p className="text-sm text-gray-500">
                {currentReminder ? getReminderTypeLabel(currentReminder.type) : ''}
              </p>
            </div>
          </div>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              {(() => {
                const row = overdueList.find((r) => r.progressId === currentReminder?.progressId);
                if (!row) return null;
                return (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-3">
                      <User className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-gray-500">接收人：</span>
                        <span className="font-medium text-gray-900">{row.userName}</span>
                        <span className="text-gray-500 ml-2">({row.departmentName})</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <BookOpen className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-gray-500">课程：</span>
                        <span className="font-medium text-gray-900">{row.courseTitle}</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Clock className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                      <div>
                        <span className="text-gray-500">逾期：</span>
                        <span className="font-medium text-red-600">{row.overdueDays}天</span>
                        <span className="text-gray-500 ml-2">(截止: {row.deadline})</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
            <p className="text-sm text-gray-600">
              系统将通过站内消息发送催学通知，员工将在消息中心收到该提醒。
            </p>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setConfirmModalOpen(false)}>
            取消
          </Button>
          <Button variant="warning" onClick={confirmSingleReminder} leftIcon={<Send className="w-4 h-4" />}>
            确认发送
          </Button>
        </ModalFooter>
      </Modal>

      <Modal open={batchConfirmOpen} onClose={() => setBatchConfirmOpen(false)}>
        <ModalHeader onClose={() => setBatchConfirmOpen(false)}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
              <Send className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">确认批量催学</h3>
              <p className="text-sm text-gray-500">将向选中的 {selectedIds.length} 名员工发送催学通知</p>
            </div>
          </div>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-4">
            <div className="bg-primary-50 border border-primary-200 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-primary-600 shrink-0" />
                <div className="text-sm">
                  <span className="text-gray-500">已选择</span>
                  <span className="font-semibold text-gray-900 mx-1">{selectedIds.length}</span>
                  <span className="text-gray-500">名员工，将根据其逾期状态发送对应级别的催学通知。</span>
                </div>
              </div>
            </div>
            <div className="max-h-48 overflow-auto rounded-xl border border-gray-200">
              {selectedIds.map((pid) => {
                const row = overdueList.find((r) => r.progressId === pid);
                if (!row) return null;
                return (
                  <div key={pid} className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100 last:border-b-0 text-sm">
                    <div className="flex items-center gap-3">
                      <Avatar name={row.userName} size="xs" />
                      <span className="font-medium text-gray-900">{row.userName}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-500">{row.courseTitle}</span>
                      {getStatusBadge(row.status)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setBatchConfirmOpen(false)}>
            取消
          </Button>
          <Button variant="warning" onClick={confirmBatchReminder} leftIcon={<Send className="w-4 h-4" />}>
            确认批量催学
          </Button>
        </ModalFooter>
      </Modal>
    </PageContainer>
  );
}
