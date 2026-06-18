import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Notification, NotificationType } from '@/types';
import { notifications as mockNotifications } from '@/mocks/notifications';
import { useAuthStore } from './authStore';
import { useLearningStore } from './learningStore';
import { useCourseStore } from './courseStore';
import { users } from '@/mocks/users';
import { departments } from '@/mocks/departments';

interface NotificationStore {
  notifications: Notification[];

  getMyNotifications: (userId?: string) => Notification[];
  getUnreadCount: (userId?: string) => number;
  getNotificationsByType: (type: NotificationType, userId?: string) => Notification[];
  markAsRead: (notificationId: string) => boolean;
  markAllAsRead: (userId?: string) => number;
  deleteNotification: (notificationId: string) => boolean;
  clearAllNotifications: (userId?: string) => number;

  sendNotification: (notification: Omit<Notification, 'id' | 'isRead' | 'createdAt'>) => Notification;
  sendBatchNotification: (
    userIds: string[],
    notification: Omit<Notification, 'id' | 'userId' | 'isRead' | 'createdAt'>
  ) => Notification[];

  sendReminder: (
    targetUserIds: string[],
    courseId: string,
    type: 'first' | 'second' | 'urgent',
    channel?: 'system' | 'email'
  ) => Notification[];
  sendOverdueReminders: () => Notification[];
  sendCertificateNotification: (userId: string, certificateId: string, courseTitle: string) => Notification;
  sendAssignmentNotification: (userId: string, courseId: string, courseTitle: string) => Notification;
}

const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const getReminderContent = (
  type: 'first' | 'second' | 'urgent',
  courseTitle: string,
  deadline?: string
) => {
  const deadlineText = deadline ? `，截止日期为${deadline}` : '';
  switch (type) {
    case 'first':
      return `温馨提醒：您的《${courseTitle}》课程尚未完成${deadlineText}，请合理安排学习时间。`;
    case 'second':
      return `再次提醒：您的《${courseTitle}》课程进度较慢${deadlineText}，请尽快完成学习。`;
    case 'urgent':
      return `紧急催学：您的《${courseTitle}》即将到期或已逾期${deadlineText}，请立即开始学习！`;
  }
};

const getReminderTitle = (type: 'first' | 'second' | 'urgent') => {
  switch (type) {
    case 'first':
      return '学习进度提醒';
    case 'second':
      return '再次催学通知';
    case 'urgent':
      return '紧急催学通知';
  }
};

export const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      notifications: mockNotifications,

      getMyNotifications: (userId) => {
        const uid = userId || useAuthStore.getState().user?.id;
        if (!uid) return [];
        return get()
          .notifications.filter((n) => n.userId === uid)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      },

      getUnreadCount: (userId) => {
        return get().getMyNotifications(userId).filter((n) => !n.isRead).length;
      },

      getNotificationsByType: (type, userId) => {
        return get().getMyNotifications(userId).filter((n) => n.type === type);
      },

      markAsRead: (notificationId) => {
        const exists = get().notifications.some((n) => n.id === notificationId);
        if (!exists) return false;

        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === notificationId
              ? { ...n, isRead: true, readAt: new Date().toISOString() }
              : n
          ),
        }));
        return true;
      },

      markAllAsRead: (userId) => {
        const uid = userId || useAuthStore.getState().user?.id;
        if (!uid) return 0;

        let count = 0;
        set((state) => ({
          notifications: state.notifications.map((n) => {
            if (n.userId === uid && !n.isRead) {
              count++;
              return { ...n, isRead: true, readAt: new Date().toISOString() };
            }
            return n;
          }),
        }));
        return count;
      },

      deleteNotification: (notificationId) => {
        const exists = get().notifications.some((n) => n.id === notificationId);
        if (!exists) return false;

        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== notificationId),
        }));
        return true;
      },

      clearAllNotifications: (userId) => {
        const uid = userId || useAuthStore.getState().user?.id;
        if (!uid) return 0;

        const userNotifs = get().notifications.filter((n) => n.userId === uid);
        const count = userNotifs.length;

        set((state) => ({
          notifications: state.notifications.filter((n) => n.userId !== uid),
        }));
        return count;
      },

      sendNotification: (notificationData) => {
        const newNotification: Notification = {
          ...notificationData,
          id: generateId('notif'),
          isRead: false,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          notifications: [newNotification, ...state.notifications],
        }));

        return newNotification;
      },

      sendBatchNotification: (userIds, notificationData) => {
        const now = new Date().toISOString();
        const newNotifications: Notification[] = userIds.map((uid) => ({
          ...notificationData,
          id: generateId('notif'),
          userId: uid,
          isRead: false,
          createdAt: now,
        }));

        set((state) => ({
          notifications: [...newNotifications, ...state.notifications],
        }));

        return newNotifications;
      },

      sendReminder: (targetUserIds, courseId, type) => {
        const course = useCourseStore.getState().getCourseById(courseId);
        if (!course) return [];

        const title = getReminderTitle(type);
        const content = getReminderContent(type, course.title, course.deadline);

        return get().sendBatchNotification(targetUserIds, {
          type: 'reminder',
          title,
          content,
          relatedId: courseId,
          relatedType: 'course',
        });
      },

      sendOverdueReminders: () => {
        const overdueProgress = useLearningStore.getState().getOverdueProgress();
        const targetUserIds = overdueProgress.map((p) => p.userId);
        const uniqueUserIds = Array.from(new Set(targetUserIds));

        const sentNotifications: Notification[] = [];

        uniqueUserIds.forEach((uid) => {
          const userOverdue = overdueProgress.filter((p) => p.userId === uid);
          const courseIds = userOverdue.map((p) => p.courseId);
          const courseTitles = courseIds
            .map((id) => useCourseStore.getState().getCourseById(id)?.title)
            .filter(Boolean);

          const content = `您有${userOverdue.length}门课程已逾期：${courseTitles.join('、')}，请尽快完成学习或联系管理员。`;

          const notif = get().sendNotification({
            userId: uid,
            type: 'reminder',
            title: '学习进度逾期提醒',
            content,
            relatedType: 'reminder',
          });

          sentNotifications.push(notif);
        });

        return sentNotifications;
      },

      sendCertificateNotification: (userId, certificateId, courseTitle) => {
        return get().sendNotification({
          userId,
          type: 'certificate',
          title: '恭喜获得证书',
          content: `恭喜您完成《${courseTitle}》学习并通过考试，证书已颁发，可前往证书中心查看下载。`,
          relatedId: certificateId,
          relatedType: 'certificate',
        });
      },

      sendAssignmentNotification: (userId, courseId, courseTitle) => {
        const course = useCourseStore.getState().getCourseById(courseId);
        const deadlineText = course?.deadline ? `，截止日期：${course.deadline}` : '';

        return get().sendNotification({
          userId,
          type: 'assignment',
          title: '新课程已分配',
          content: `系统已为您分配《${courseTitle}》课程${deadlineText}，请前往学习中心开始学习。`,
          relatedId: courseId,
          relatedType: 'course',
        });
      },
    }),
    {
      name: 'training-notification-storage',
    }
  )
);
