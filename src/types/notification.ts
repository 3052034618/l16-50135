export type NotificationType = 'system' | 'assignment' | 'reminder' | 'certificate' | 'expiry';

export type ReminderType = 'first' | 'second' | 'urgent';

export type ReminderChannel = 'system' | 'email' | 'sms';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  content: string;
  relatedId?: string;
  relatedType?: string;
  isRead: boolean;
  createdAt: string;
  readAt?: string;
}

export interface ReminderRecord {
  id: string;
  userId: string;
  targetUserId: string;
  courseId: string;
  type: ReminderType;
  sentAt: string;
  channel: ReminderChannel;
}

export interface NotificationFilter {
  type?: NotificationType;
  isRead?: boolean;
  startDate?: string;
  endDate?: string;
}

export interface CreateNotificationParams {
  userId: string;
  type: NotificationType;
  title: string;
  content: string;
  relatedId?: string;
  relatedType?: string;
}

export interface SendReminderParams {
  userId: string;
  targetUserIds: string[];
  courseId: string;
  type: ReminderType;
  channel: ReminderChannel;
}
