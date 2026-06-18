import { cn } from '@/lib/utils';
import { Inbox } from 'lucide-react';

interface EmptyProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  className?: string;
}

export default function Empty({
  title = '暂无数据',
  description,
  icon,
  className,
}: EmptyProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 px-4',
        'bg-white rounded-xl border border-gray-200 border-dashed',
        className
      )}
    >
      <div className="mb-4 text-gray-300">
        {icon || <Inbox className="w-16 h-16" />}
      </div>
      <p className="text-base font-semibold text-gray-700 mb-1">{title}</p>
      {description && (
        <p className="text-sm text-gray-500 text-center max-w-md">{description}</p>
      )}
    </div>
  );
}
