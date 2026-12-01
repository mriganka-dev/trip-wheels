"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  targetLabel?: string;
  consequence: string;
  actionLabel: string;
  destructive?: boolean;
  noteMode?: "none" | "optional" | "required";
  noteLabel?: string;
  notePlaceholder?: string;
  onConfirm: (note: string) => Promise<void> | void;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  targetLabel,
  consequence,
  actionLabel,
  destructive = false,
  noteMode = "none",
  noteLabel = "Note",
  notePlaceholder = "Add a short note",
  onConfirm,
}: ConfirmDialogProps) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (noteMode === "required" && !note.trim()) {
      setError("Please enter a note before continuing.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onConfirm(note.trim());
      setNote("");
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {title}
            {targetLabel ? `: ${targetLabel}` : ""}
          </AlertDialogTitle>
          <AlertDialogDescription>{consequence}</AlertDialogDescription>
        </AlertDialogHeader>

        {noteMode !== "none" && (
          <div className="flex flex-col gap-2 py-2">
            <Label htmlFor="confirm-dialog-note">
              {noteLabel}
              {noteMode === "required" ? " *" : ""}
            </Label>
            <Textarea
              id="confirm-dialog-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={notePlaceholder}
              disabled={busy}
            />
          </div>
        )}

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={busy}
            className={
              destructive
                ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                : undefined
            }
          >
            {busy ? "Please wait..." : actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
