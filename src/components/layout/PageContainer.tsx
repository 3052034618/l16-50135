import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PageContainerProps {
  title: string;
  description?: string;
  children: ReactNode;
  backTo?: string;
  className?: string;
  headerExtra?: ReactNode;
}

export default function PageContainer({
  title,
  description,
  children,
  backTo,
  className,
  headerExtra,
}: PageContainerProps) {
  const navigate = useNavigate();

  return (
    <div className={cn('space-y-6', className)}>
      <div className="space-y-1">
        <div className="flex items-center gap-3 flex-wrap">
          {backTo && (
            <button
              onClick={() => navigate(backTo)}
              className="w-9 h-9 rounded-lg border border-gray-200 bg-white text-gray-600 hover:text-navy-800 hover:border-navy-800/30 hover:bg-navy-800/5 transition-colors flex items-center justify-center"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{title}</h1>
          {headerExtra}
        </div>
        {description && (
          <p className="text-sm text-gray-500 ml-0">{description}</p>
        )}
      </div>
      <div>{children}</div>
    </div>
  );
}
