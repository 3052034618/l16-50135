import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ColorVariant = 'primary' | 'success' | 'warning' | 'danger' | 'info';

interface KpiCardProps {
  icon: LucideIcon;
  title: string;
  value: string | number;
  trend?: number;
  trendUp?: boolean;
  colorVariant?: ColorVariant;
}

const gradientMap: Record<ColorVariant, string> = {
  primary: 'from-primary-500 to-primary-700',
  success: 'from-success-500 to-success-700',
  warning: 'from-warning-500 to-warning-700',
  danger: 'from-danger-500 to-danger-700',
  info: 'from-info-500 to-info-700',
};

const bgLightMap: Record<ColorVariant, string> = {
  primary: 'bg-primary-100',
  success: 'bg-success-100',
  warning: 'bg-warning-100',
  danger: 'bg-danger-100',
  info: 'bg-info-100',
};

const textColorMap: Record<ColorVariant, string> = {
  primary: 'text-primary-600',
  success: 'text-success-600',
  warning: 'text-warning-600',
  danger: 'text-danger-600',
  info: 'text-info-600',
};

export default function KpiCard({
  icon: Icon,
  title,
  value,
  trend,
  trendUp = true,
  colorVariant = 'primary',
}: KpiCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl p-6 transition-all duration-300',
        'hover:shadow-2xl hover:-translate-y-1',
        'shadow-lg shadow-gray-200/60',
        'bg-white border border-gray-100'
      )}
    >
      <div
        className={cn(
          'absolute top-0 right-0 w-32 h-32 opacity-10 rounded-full blur-3xl -translate-y-1/3 translate-x-1/3',
          `bg-gradient-to-br ${gradientMap[colorVariant]}`
        )}
      />
      <div className="relative flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-500 mb-2 truncate">{title}</p>
          <p className="text-3xl font-bold text-gray-900 tracking-tight">{value}</p>
          {trend !== undefined && (
            <div className="mt-3 flex items-center gap-1.5">
              {trendUp ? (
                <TrendingUp className={cn('w-4 h-4', textColorMap.success)} />
              ) : (
                <TrendingDown className={cn('w-4 h-4', textColorMap.danger)} />
              )}
              <span
                className={cn(
                  'text-sm font-semibold',
                  trendUp ? textColorMap.success : textColorMap.danger
                )}
              >
                {Math.abs(trend)}%
              </span>
              <span className="text-xs text-gray-400">同比上月</span>
            </div>
          )}
        </div>
        <div
          className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center shrink-0',
            bgLightMap[colorVariant]
          )}
        >
          <Icon className={cn('w-6 h-6', textColorMap[colorVariant])} />
        </div>
      </div>
    </div>
  );
}
