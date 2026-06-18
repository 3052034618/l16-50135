import * as React from "react";
import { cn } from "@/lib/utils";

export type ProgressVariant = "primary" | "success" | "warning" | "danger";

export type ProgressSize = "sm" | "md" | "lg";

export interface ProgressProps {
  value: number;
  max?: number;
  variant?: ProgressVariant;
  size?: ProgressSize;
  showLabel?: boolean;
  className?: string;
}

const variantClasses: Record<ProgressVariant, string> = {
  primary: "bg-gradient-to-r from-primary-600 to-primary-500",
  success: "bg-gradient-to-r from-green-600 to-green-500",
  warning: "bg-gradient-to-r from-amber-500 to-amber-400",
  danger: "bg-gradient-to-r from-red-600 to-red-500",
};

const sizeClasses: Record<ProgressSize, string> = {
  sm: "h-1.5 text-xs",
  md: "h-2.5 text-sm",
  lg: "h-4 text-base",
};

export default function Progress({
  value,
  max = 100,
  variant = "primary",
  size = "md",
  showLabel = true,
  className,
}: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const [displayValue, setDisplayValue] = React.useState(0);

  React.useEffect(() => {
    const timer = requestAnimationFrame(() => setDisplayValue(percentage));
    return () => cancelAnimationFrame(timer);
  }, [percentage]);

  return (
    <div className={cn("w-full", className)}>
      <div
        className={cn(
          "w-full bg-gray-200 rounded-full overflow-hidden",
          sizeClasses[size]
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700 ease-out",
            variantClasses[variant]
          )}
          style={{ width: `${displayValue}%` }}
        />
      </div>
      {showLabel && (
        <div className="mt-1.5 flex justify-end">
          <span className="font-medium text-gray-600">
            {Math.round(displayValue)}%
          </span>
        </div>
      )}
    </div>
  );
}
