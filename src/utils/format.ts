import type { UserRole } from '@/types/user';
import type { CourseType, CourseRequirement, CourseStatus, MaterialType, QuestionType } from '@/types/course';
import type { LearningStatus as LearningStatusType } from '@/types/learning';
import type { NotificationType } from '@/types/notification';

export const formatPercent = (
  value: number,
  total: number = 100,
  decimals: number = 1
): string => {
  if (total === 0) return '0%';
  const percent = (value / total) * 100;
  return `${percent.toFixed(decimals)}%`;
};

export const formatNumber = (
  num: number,
  decimals: number = 0,
  useGrouping: boolean = true
): string => {
  if (num === null || num === undefined || isNaN(num)) return '0';
  return num.toLocaleString('zh-CN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping,
  });
};

export const formatCompactNumber = (num: number): string => {
  if (num === null || num === undefined || isNaN(num)) return '0';
  if (num >= 10000) {
    return `${(num / 10000).toFixed(1)}万`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}k`;
  }
  return num.toString();
};

export const formatScore = (score: number, total: number = 100): string => {
  return `${score}/${total}`;
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

export const maskPhone = (phone: string): string => {
  if (!phone || phone.length < 7) return phone || '';
  return phone.slice(0, 3) + '****' + phone.slice(-4);
};

export const maskEmail = (email: string): string => {
  if (!email || !email.includes('@')) return email || '';
  const [name, domain] = email.split('@');
  if (name.length <= 2) return name + '***@' + domain;
  return name.slice(0, 2) + '***@' + domain;
};

export const truncateText = (text: string, maxLength: number, suffix: string = '...'): string => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + suffix;
};

export const ROLE_NAME_MAP: Record<UserRole, string> = {
  admin: '管理员',
  manager: '部门经理',
  employee: '普通员工',
  executive: '管理层',
};

export const getRoleName = (role: UserRole): string => {
  return ROLE_NAME_MAP[role] || role;
};

export const ROLE_COLOR_MAP: Record<UserRole, string> = {
  admin: 'danger',
  manager: 'warning',
  employee: 'info',
  executive: 'primary',
};

export const COURSE_TYPE_MAP: Record<CourseType, string> = {
  compliance: '合规培训',
  skill: '技能提升',
  onboarding: '入职培训',
  management: '管理培训',
};

export const getCourseTypeName = (type: CourseType): string => {
  return COURSE_TYPE_MAP[type] || type;
};

export const COURSE_TYPE_COLOR_MAP: Record<CourseType, string> = {
  compliance: 'danger',
  skill: 'success',
  onboarding: 'info',
  management: 'warning',
};

export const COURSE_REQUIREMENT_MAP: Record<CourseRequirement, string> = {
  required: '必修',
  optional: '选修',
};

export const getCourseRequirementName = (req: CourseRequirement): string => {
  return COURSE_REQUIREMENT_MAP[req] || req;
};

export const COURSE_STATUS_MAP: Record<CourseStatus, string> = {
  draft: '草稿',
  published: '已发布',
  archived: '已归档',
};

export const getCourseStatusName = (status: CourseStatus): string => {
  return COURSE_STATUS_MAP[status] || status;
};

export const COURSE_STATUS_COLOR_MAP: Record<CourseStatus, string> = {
  draft: 'secondary',
  published: 'success',
  archived: 'default',
};

export const LEARNING_STATUS_MAP: Record<LearningStatusType, string> = {
  not_started: '未开始',
  in_progress: '学习中',
  completed: '已完成',
  expired: '已过期',
};

export const getLearningStatusName = (status: LearningStatusType): string => {
  return LEARNING_STATUS_MAP[status] || status;
};

export const LEARNING_STATUS_COLOR_MAP: Record<LearningStatusType, string> = {
  not_started: 'default',
  in_progress: 'info',
  completed: 'success',
  expired: 'danger',
};

export const MATERIAL_TYPE_MAP: Record<MaterialType, string> = {
  video: '视频',
  document: '文档',
  pdf: 'PDF',
  ppt: 'PPT',
};

export const getMaterialTypeName = (type: MaterialType): string => {
  return MATERIAL_TYPE_MAP[type] || type;
};

export const QUESTION_TYPE_MAP: Record<QuestionType, string> = {
  single: '单选题',
  multiple: '多选题',
  boolean: '判断题',
};

export const getQuestionTypeName = (type: QuestionType): string => {
  return QUESTION_TYPE_MAP[type] || type;
};

export const NOTIFICATION_TYPE_MAP: Record<NotificationType, string> = {
  system: '系统通知',
  assignment: '课程分配',
  reminder: '催学提醒',
  certificate: '证书通知',
  expiry: '到期提醒',
};

export const getNotificationTypeName = (type: NotificationType): string => {
  return NOTIFICATION_TYPE_MAP[type] || type;
};

export const NOTIFICATION_TYPE_COLOR_MAP: Record<NotificationType, string> = {
  system: 'info',
  assignment: 'primary',
  reminder: 'warning',
  certificate: 'success',
  expiry: 'danger',
};
