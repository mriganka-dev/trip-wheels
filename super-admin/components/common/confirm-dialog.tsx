"use client";

import * as React from "react";
import { AlertCircle, ShieldAlert } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type ConfirmActionType =
  | "approve"
  | "reject"
  | "suspend"
  | "override"
  | "default";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  targetName: string;
  consequence: string;
  confirmLabel?: string;
  cancelLabel?: string;
  actionType?: ConfirmActionType;
  requireNote?: boolean;
  minNoteLength?: number;
  noteLabel?: string;
  notePlaceholder?: string;
  onConfirm: (note: string) => Promise<void> | void;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  targetName,
  consequence,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  actionType = "default",
  requireNote = false,
  minNoteLength = 5,
  noteLabel = "Audit note",
  notePlaceholder = "Enter a clear reason for this action...",
  onConfirm,
}: ConfirmDialogProps) {
  const [note, setNote] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const isMandatoryNote =
    requireNote ||
    actionType === "reject" ||
    actionType === "suspend" ||
    actionType === "override";

  const isDestructive =
    actionType === "reject" ||
    actionType === "suspend" ||
    actionType === "override";

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setNote("");
      setError(null);
      setIsSubmitting(false);
    }
    onOpenChange(nextOpen);
  };

  const handleConfirm = async () => {
    const trimmed = note.trim();
    if (isMandatoryNote && trimmed.length < minNoteLength) {
      setError(`Please enter a note of at least ${minNoteLength} characters.`);
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await onConfirm(trimmed);
      handleOpenChange(false);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Action failed. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>
            <span className="font-medium text-foreground">{targetName}</span>
            {": "}
            {consequence}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-3 py-1">
          <div className="space-y-1.5">
            <Label htmlFor="confirm-dialog-note" className="text-xs">
              {noteLabel}
              {isMandatoryNote ? " (required)" : " (optional)"}
            </Label>
            <Textarea
              id="confirm-dialog-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={notePlaceholder}
              rows={3}
              disabled={isSubmitting}
            />
          </div>

          <div className="flex items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
            <ShieldAlert className="size-3.5 shrink-0" />
            <span>This action is recorded in the audit log.</span>
          </div>

          {error && (
            <Alert variant="destructive" className="py-2">
              <AlertCircle className="size-4" />
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSubmitting}>
            {cancelLabel}
          </AlertDialogCancel>
          <Button
            variant={isDestructive ? "destructive" : "default"}
            isLoading={isSubmitting}
            onClick={handleConfirm}
            className="cursor-pointer"
          >
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
