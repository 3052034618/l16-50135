import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import relativeTime from 'dayjs/plugin/relativeTime';
import duration from 'dayjs/plugin/duration';

dayjs.locale('zh-cn');
dayjs.extend(relativeTime);
dayjs.extend(duration);

export type DateInput = string | number | Date | dayjs.Dayjs;

export const formatDate = (
  date: DateInput,
  format: string = 'YYYY-MM-DD'
): string => {
  if (!date) return '-';
  return dayjs(date).format(format);
};

export const formatDateTime = (date: DateInput): string => {
  return formatDate(date, 'YYYY-MM-DD HH:mm:ss');
};

export const formatTime = (date: DateInput): string => {
  return formatDate(date, 'HH:mm:ss');
};

export const formatRelativeTime = (date: DateInput): string => {
  if (!date) return '-';
  return dayjs(date).fromNow();
};

export const getDaysRemaining = (
  deadline: DateInput,
  from: DateInput = new Date()
): number => {
  if (!deadline) return 0;
  const end = dayjs(deadline).endOf('day');
  const start = dayjs(from).startOf('day');
  return end.diff(start, 'day');
};

export const isExpired = (
  date: DateInput,
  compareTo: DateInput = new Date()
): boolean => {
  if (!date) return false;
  return dayjs(date).isBefore(dayjs(compareTo));
};

export const isToday = (date: DateInput): boolean => {
  return dayjs(date).isSame(dayjs(), 'day');
};

export const isThisMonth = (date: DateInput): boolean => {
  return dayjs(date).isSame(dayjs(), 'month');
};

export const addDays = (date: DateInput, days: number): dayjs.Dayjs => {
  return dayjs(date).add(days, 'day');
};

export const addMonths = (date: DateInput, months: number): dayjs.Dayjs => {
  return dayjs(date).add(months, 'month');
};

export const getStartOfDay = (date: DateInput): dayjs.Dayjs => {
  return dayjs(date).startOf('day');
};

export const getEndOfDay = (date: DateInput): dayjs.Dayjs => {
  return dayjs(date).endOf('day');
};

export const getMonthRange = (date: DateInput = new Date()): [string, string] => {
  const d = dayjs(date);
  return [d.startOf('month').format('YYYY-MM-DD'), d.endOf('month').format('YYYY-MM-DD')];
};

export const formatDuration = (minutes: number): string => {
  if (minutes < 60) return `${minutes}分钟`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) return `${hours}小时`;
  return `${hours}小时${mins}分钟`;
};

export const formatSeconds = (seconds: number): string => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export { dayjs };
