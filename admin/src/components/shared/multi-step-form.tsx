"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

export interface StepItem {
  id: string;
  label: string;
}

export interface MultiStepFormProps {
  steps: StepItem[];
  currentStep: string;
  onStepChange: (stepId: string) => void;
  onNext?: () => void;
  onBack?: () => void;
  isFirstStep?: boolean;
  isLastStep?: boolean;
  isSubmitting?: boolean;
  submitLabel?: string;
  children: React.ReactNode;
}

export function MultiStepForm({
  steps,
  currentStep,
  onStepChange,
  onNext,
  onBack,
  isFirstStep = false,
  isLastStep = false,
  isSubmitting = false,
  submitLabel = "Save",
  children,
}: MultiStepFormProps) {
  return (
    <div className="flex flex-col gap-6">
      <Tabs value={currentStep} onValueChange={onStepChange}>
        <TabsList className="w-full justify-start overflow-x-auto">
          {steps.map((step, index) => (
            <TabsTrigger key={step.id} value={step.id}>
              {index + 1}. {step.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div>{children}</div>

      <div className="flex items-center justify-between gap-3 pt-4 border-t border-border">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={isFirstStep || isSubmitting}
        >
          Previous
        </Button>

        {isLastStep ? (
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : submitLabel}
          </Button>
        ) : (
          <Button type="button" onClick={onNext} disabled={isSubmitting}>
            Next
          </Button>
        )}
      </div>
    </div>
  );
}
