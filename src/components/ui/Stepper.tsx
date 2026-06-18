import * as React from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface StepperContextValue {
  currentStep: number;
  orientation: "horizontal" | "vertical";
}

const StepperContext = React.createContext<StepperContextValue | null>(null);

function useStepperContext() {
  const ctx = React.useContext(StepperContext);
  if (!ctx) throw new Error("Step components must be used within <Stepper>");
  return ctx;
}

export interface StepperProps {
  currentStep: number;
  orientation?: "horizontal" | "vertical";
  children: React.ReactNode;
  className?: string;
}

export default function Stepper({
  currentStep,
  orientation = "horizontal",
  children,
  className,
}: StepperProps) {
  const steps = React.Children.toArray(children);

  return (
    <StepperContext.Provider value={{ currentStep, orientation }}>
      <div
        className={cn(
          orientation === "horizontal"
            ? "flex items-start"
            : "flex flex-col",
          className
        )}
      >
        {steps.map((step, index) => (
          <React.Fragment key={index}>
            <div
              className={cn(
                orientation === "horizontal" ? "flex-1" : "flex items-start"
              )}
            >
              {step}
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  "bg-gray-200 transition-colors duration-300",
                  orientation === "horizontal"
                    ? "h-0.5 mt-5 mx-2 -ml-2"
                    : "w-0.5 h-8 ml-5 my-1"
                )}
                style={{
                  backgroundColor:
                    index < currentStep ? "#0F3460" : undefined,
                }}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </StepperContext.Provider>
  );
}

export interface StepProps {
  index?: number;
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  className?: string;
}

Step.displayName = "Step";
export function Step({
  index,
  title,
  description,
  icon,
  className,
}: StepProps) {
  const { currentStep, orientation } = useStepperContext();
  const stepIndex = index ?? 0;
  const isCompleted = stepIndex < currentStep;
  const isActive = stepIndex === currentStep;

  return (
    <div
      className={cn(
        "flex",
        orientation === "horizontal" ? "flex-col items-center" : "items-start",
        className
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center w-10 h-10 rounded-full border-2 font-semibold text-sm transition-all duration-300 shrink-0",
          isCompleted
            ? "bg-primary-500 border-primary-500 text-white"
            : isActive
            ? "bg-white border-primary-500 text-primary-500 ring-4 ring-primary-100"
            : "bg-white border-gray-300 text-gray-400"
        )}
      >
        {isCompleted ? (
          <Check className="w-5 h-5" />
        ) : icon ? (
          icon
        ) : (
          stepIndex + 1
        )}
      </div>
      {(title || description) && (
        <div
          className={cn(
            orientation === "horizontal" ? "mt-2 text-center" : "ml-3 mt-1"
          )}
        >
          {title && (
            <div
              className={cn(
                "text-sm font-medium",
                isCompleted || isActive ? "text-gray-900" : "text-gray-400"
              )}
            >
              {title}
            </div>
          )}
          {description && (
            <div
              className={cn(
                "text-xs mt-0.5",
                isCompleted || isActive ? "text-gray-500" : "text-gray-400"
              )}
            >
              {description}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
