import * as React from "react";
import { cn } from "@/lib/utils";

export type CardShadow = "none" | "sm" | "md" | "lg" | "xl";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  shadow?: CardShadow;
}

const shadowClasses: Record<CardShadow, string> = {
  none: "",
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-lg",
  xl: "shadow-xl",
};

function Card({
  hoverable = false,
  shadow = "md",
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "bg-white rounded-xl border border-gray-200 overflow-hidden transition-all duration-200",
        shadowClasses[shadow],
        hoverable && "hover:shadow-xl hover:-translate-y-0.5 cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

CardHeader.displayName = "CardHeader";
function CardHeader({ className, children, ...props }: CardHeaderProps) {
  return (
    <div
      className={cn("px-6 py-4 border-b border-gray-100", className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

CardTitle.displayName = "CardTitle";
function CardTitle({ className, children, ...props }: CardTitleProps) {
  return (
    <h3
      className={cn("text-lg font-semibold text-gray-900", className)}
      {...props}
    >
      {children}
    </h3>
  );
}

interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {}

CardContent.displayName = "CardContent";
function CardContent({ className, children, ...props }: CardContentProps) {
  return (
    <div className={cn("px-6 py-4", className)} {...props}>
      {children}
    </div>
  );
}

interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

CardFooter.displayName = "CardFooter";
function CardFooter({ className, children, ...props }: CardFooterProps) {
  return (
    <div
      className={cn("px-6 py-4 border-t border-gray-100", className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface CardActionsProps extends React.HTMLAttributes<HTMLDivElement> {}

CardActions.displayName = "CardActions";
function CardActions({ className, children, ...props }: CardActionsProps) {
  return (
    <div
      className={cn(
        "px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-2",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export { CardHeader, CardTitle, CardContent, CardFooter, CardActions };
export default Card;
