import { useState, useMemo } from 'react';
import {
  Bell, Inbox, Settings, BookOpen, Award, AlertTriangle,
  CheckCheck, Trash2, Search, Eye, EyeOff, Clock,
} from 'lucide-react';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import Modal, { ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { useNotificationStore } from '@/stores/notificationStore';
import { useAuthStore } from '@/stores/authStore';
import type { Notification, NotificationType } from '@/types';
import { cn } from '@/lib/utils';

type CategoryKey = 'all' | NotificationType;

interface CategoryItem {
  key: CategoryKey;
  label: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}

const CATEGORIES: CategoryItem[] = [
  { key: 'all', label: '全部消息', icon: <Inbox className="w-4 h-4" />, color: 'text-gray-700', bgColor: 'bg-gray-100' },
  { key: 'system', label: '系统通知', icon: <Settings className="w-4 h-4" />, color: 'text-sky-700', bgColor: 'bg-sky-100' },
  { key: 'assignment', label: '课程分配', icon: <BookOpen className="w-4 h-4" />, color: 'text-teal-700', bgColor: 'bg-teal-100' },
  { key: 'reminder', label: '催学提醒', icon: <Bell className="w-4 h-4" />, color: 'text-amber-700', bgColor: 'bg-amber-100' },
  { key: 'certificate', label: '证书通知', icon: <Award className="w-4 h-4" />, color: 'text-violet-700', bgColor: 'bg-violet-100' },
  { key: 'expiry', label: '到期预警', icon: <AlertTriangle className="w-4 h-4" />, color: 'text-red-700', bgColor: 'bg-red-100' },
];

export default function NotificationCenter() {
  const user = useAuthStore((s) => s.user);
  const getMyNotifications = useNotificationStore((s) => s.getMyNotifications);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);
  const deleteNotification = useNotificationStore((s) => s.deleteNotification);
  const notifications = useNotificationStore((s) => s.notifications);

  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [, forceRender] = useState(0);

  const myNotifications = getMyNotifications(user?.id || 'user-001');

  const unreadCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0 };
    CATEGORIES.forEach((c) => {
      if (c.key === 'all') return;
      counts[c.key] = 0;
    });
    myNotifications.forEach((n) => {
      if (!n.isRead) {
        counts.all++;
        if (counts[n.type] !== undefined) counts[n.type]++;
      }
    });
    return counts;
  }, [myNotifications, notifications]);

  const filteredNotifications = useMemo(() => {
    let data = myNotifications;
    if (activeCategory !== 'all') {
      data = data.filter((n) => n.type === activeCategory);
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      data = data.filter((n) =>
        n.title.toLowerCase().includes(term) ||
        n.content.toLowerCase().includes(term)
      );
    }
    return data;
  }, [myNotifications, activeCategory, searchTerm, notifications]);

  const getCategoryInfo = (type: NotificationType): CategoryItem => {
    return CATEGORIES.find((c) => c.key === type) || CATEGORIES[1];
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return '刚刚';
    if (diffMins < 60) return `${diffMins}分钟前`;
    if (diffHours < 24) return `${diffHours}小时前`;
    if (diffDays < 7) return `${diffDays}天前`;
    return date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
    });
  };

  const handleMarkAsRead = (id: string) => {
    markAsRead(id);
    forceRender((v) => v + 1);
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead(user?.id || 'user-001');
    forceRender((v) => v + 1);
  };

  const handleClearRead = () => {
    setClearConfirmOpen(true);
  };

  const confirmClearRead = () => {
    myNotifications
      .filter((n) => n.isRead)
      .forEach((n) => deleteNotification(n.id));
    setClearConfirmOpen(false);
    forceRender((v) => v + 1);
  };

  const unreadTotal = unreadCounts.all || 0;

  return (
    <PageContainer
      title="消息中心"
      description="查看和管理所有系统通知、学习提醒与证书消息"
      headerExtra={
        <Badge variant="primary" className="ml-2">
          <span className="flex items-center gap-1">
            <Bell className="w-3.5 h-3.5" />
            {unreadTotal} 条未读
          </span>
        </Badge>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 min-h-[600px]">
        <div className="lg:col-span-1">
          <Card className="h-full sticky top-4">
            <CardContent className="p-3 space-y-1">
              {CATEGORIES.map((cat) => {
                const unread = unreadCounts[cat.key as string] || 0;
                const isActive = activeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    onClick={() => setActiveCategory(cat.key)}
                    className={cn(
                      'w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200',
                      isActive
                        ? 'bg-primary-50 text-primary-700 ring-1 ring-primary-200'
                        : 'text-gray-700 hover:bg-gray-50'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                          isActive ? 'bg-primary-100 text-primary-600' : cn(cat.bgColor, cat.color)
                        )}
                      >
                        {cat.icon}
                      </div>
                      <span className={cn('text-sm font-medium', isActive && 'text-primary-700')}>
                        {cat.label}
                      </span>
                    </div>
                    {unread > 0 && (
                      <span className={cn(
                        'min-w-[22px] h-5 px-1.5 rounded-full flex items-center justify-center text-xs font-semibold',
                        isActive
                          ? 'bg-primary-600 text-white'
                          : 'bg-red-500 text-white'
                      )}>
                        {unread > 99 ? '99+' : unread}
                      </span>
                    )}
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <Card>
            <CardContent>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex-1 min-w-[280px]">
                  <Input
                    placeholder="搜索消息标题或内容..."
                    leftIcon={<Search className="w-4 h-4" />}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<CheckCheck className="w-4 h-4" />}
                    onClick={handleMarkAllAsRead}
                    disabled={unreadTotal === 0}
                    className={cn(
                      'border border-gray-200',
                      unreadTotal === 0 && 'opacity-50'
                    )}
                  >
                    全部标为已读
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Trash2 className="w-4 h-4" />}
                    onClick={handleClearRead}
                    className="border border-gray-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    清空已读
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {filteredNotifications.length === 0 ? (
                  <div className="py-20 flex flex-col items-center justify-center">
                    <Inbox className="w-16 h-16 text-gray-300 mb-4" />
                    <p className="text-gray-500 text-lg mb-2">暂无消息</p>
                    <p className="text-gray-400 text-sm">
                      {searchTerm ? '没有匹配搜索条件的消息' : '当前分类下没有消息'}
                    </p>
                  </div>
                ) : (
                  filteredNotifications.map((n) => (
                    <NotificationItem
                      key={n.id}
                      notification={n}
                      onMarkAsRead={handleMarkAsRead}
                    />
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal open={clearConfirmOpen} onClose={() => setClearConfirmOpen(false)}>
        <ModalHeader onClose={() => setClearConfirmOpen(false)}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
              <Trash2 className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">确认清空已读消息</h3>
            </div>
          </div>
        </ModalHeader>
        <ModalBody>
          <p className="text-gray-600">
            确定要删除所有已读消息吗？此操作无法撤销。
          </p>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setClearConfirmOpen(false)}>
            取消
          </Button>
          <Button variant="danger" onClick={confirmClearRead}>
            确认清空
          </Button>
        </ModalFooter>
      </Modal>
    </PageContainer>
  );
}

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
}

function NotificationItem({ notification, onMarkAsRead }: NotificationItemProps) {
  const catInfo = (() => {
    switch (notification.type) {
      case 'system':
        return { color: 'text-sky-600', bg: 'bg-sky-100', icon: <Settings className="w-5 h-5" /> };
      case 'assignment':
        return { color: 'text-teal-600', bg: 'bg-teal-100', icon: <BookOpen className="w-5 h-5" /> };
      case 'reminder':
        return { color: 'text-amber-600', bg: 'bg-amber-100', icon: <Bell className="w-5 h-5" /> };
      case 'certificate':
        return { color: 'text-violet-600', bg: 'bg-violet-100', icon: <Award className="w-5 h-5" /> };
      case 'expiry':
        return { color: 'text-red-600', bg: 'bg-red-100', icon: <AlertTriangle className="w-5 h-5" /> };
      default:
        return { color: 'text-gray-600', bg: 'bg-gray-100', icon: <Inbox className="w-5 h-5" /> };
    }
  })();

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return '刚刚';
    if (diffMins < 60) return `${diffMins}分钟前`;
    if (diffHours < 24) return `${diffHours}小时前`;
    if (diffDays < 7) return `${diffDays}天前`;
    return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
  };

  return (
    <div
      className={cn(
        'relative px-5 py-4 transition-all duration-200 group',
        !notification.isRead && 'bg-primary-50/40 hover:bg-primary-50/70',
        notification.isRead && 'hover:bg-gray-50 opacity-90'
      )}
    >
      {!notification.isRead && (
        <span className="absolute top-1/2 left-3 w-2 h-2 -translate-y-1/2 rounded-full bg-red-500 shrink-0" />
      )}
      <div className={cn('flex items-start gap-4', !notification.isRead && 'pl-4')}>
        <div className={cn(
          'w-11 h-11 rounded-xl flex items-center justify-center shrink-0',
          catInfo.bg,
          catInfo.color
        )}>
          {catInfo.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-1">
            <h4 className={cn(
              'text-sm leading-5 truncate',
              !notification.isRead ? 'font-semibold text-gray-900' : 'text-gray-700'
            )}>
              {notification.title}
            </h4>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatTime(notification.createdAt)}
              </span>
            </div>
          </div>
          <p className={cn(
            'text-sm mb-3 line-clamp-2',
            notification.isRead ? 'text-gray-500' : 'text-gray-600'
          )}>
            {notification.content}
          </p>
          <div className="flex items-center gap-2">
            {!notification.isRead && (
              <button
                onClick={() => onMarkAsRead(notification.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                标为已读
              </button>
            )}
            {notification.isRead && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-500 bg-gray-100 rounded-lg">
                <EyeOff className="w-3.5 h-3.5" />
                已读
              </span>
            )}
            <Badge variant="default" size="sm" className="ml-1">
              {(() => {
                const typeMap: Record<string, string> = {
                  system: '系统通知',
                  assignment: '课程分配',
                  reminder: '催学提醒',
                  certificate: '证书通知',
                  expiry: '到期预警',
                };
                return typeMap[notification.type] || '通知';
              })()}
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
}
