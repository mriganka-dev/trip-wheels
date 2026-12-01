"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

export interface FormStep {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface MultiStepFormProps {
  steps: FormStep[];
  currentStep: string;
  onStepChange: (stepId: string) => void;
  onSubmit?: () => void;
  submitLabel?: string;
  isSubmitting?: boolean;
  error?: string | null;
}

export function MultiStepForm({
  steps,
  currentStep,
  onStepChange,
  onSubmit,
  submitLabel = "Save",
  isSubmitting = false,
  error = null,
}: MultiStepFormProps) {
  const currentIndex = Math.max(
    0,
    steps.findIndex((s) => s.id === currentStep)
  );
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === steps.length - 1;

  return (
    <Tabs value={currentStep} onValueChange={onStepChange} className="space-y-4">
      <TabsList className="w-full justify-start overflow-x-auto">
        {steps.map((step, idx) => (
          <TabsTrigger key={step.id} value={step.id}>
            {idx + 1}. {step.label}
          </TabsTrigger>
        ))}
      </TabsList>

      {steps.map((step) => (
        <TabsContent key={step.id} value={step.id} className="space-y-4">
          {step.content}
        </TabsContent>
      ))}

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between pt-2">
        <Button
          type="button"
          variant="outline"
          disabled={isFirst || isSubmitting}
          onClick={() => onStepChange(steps[currentIndex - 1].id)}
        >
          Previous
        </Button>
        {isLast ? (
          <Button
            type="button"
            disabled={isSubmitting}
            onClick={onSubmit}
          >
            {isSubmitting ? "Saving..." : submitLabel}
          </Button>
        ) : (
          <Button
            type="button"
            disabled={isSubmitting}
            onClick={() => onStepChange(steps[currentIndex + 1].id)}
          >
            Next
          </Button>
        )}
      </div>
    </Tabs>
  );
}
