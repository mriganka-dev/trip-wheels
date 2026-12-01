"use client";

import { useRef, useState } from "react";
import { Camera, FileText, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

export type FileUploadKind = "photo" | "document";

const RULES: Record<
  FileUploadKind,
  { accept: string; mimeTypes: string[]; maxBytes: number; maxLabel: string }
> = {
  photo: {
    accept: "image/jpeg,image/png,image/webp",
    mimeTypes: ["image/jpeg", "image/png", "image/webp"],
    maxBytes: 5 * 1024 * 1024,
    maxLabel: "5 MB",
  },
  document: {
    accept: "image/jpeg,image/png,image/webp,application/pdf",
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
    maxBytes: 8 * 1024 * 1024,
    maxLabel: "8 MB",
  },
};

interface FileUploadProps {
  kind: FileUploadKind;
  value?: File | null;
  onChange: (file: File | null) => void;
  disabled?: boolean;
}

export function FileUpload({
  kind,
  value = null,
  onChange,
  disabled = false,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const rule = RULES[kind];

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!rule.mimeTypes.includes(file.type)) {
      setError(`Unsupported file type. Allowed: ${rule.maxLabel} max.`);
      return;
    }
    if (file.size > rule.maxBytes) {
      setError(`File is too large. Maximum size is ${rule.maxLabel}.`);
      return;
    }
    setError(null);
    if (file.type.startsWith("image/")) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
    onChange(file);
  };

  const handleRemove = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setError(null);
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
    if (cameraRef.current) cameraRef.current.value = "";
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept={rule.accept}
        className="hidden"
        disabled={disabled}
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        disabled={disabled}
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {!value ? (
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-dashed p-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="mr-1.5 h-4 w-4" />
            Choose a file
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => cameraRef.current?.click()}
            className="sm:hidden"
          >
            <Camera className="mr-1.5 h-4 w-4" />
            Take a photo
          </Button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-md border p-3">
          <div className="flex items-center gap-3 min-w-0">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={value.name}
                className="h-12 w-12 rounded object-cover border"
              />
            ) : (
              <FileText className="h-8 w-8 text-muted-foreground shrink-0" />
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{value.name}</p>
              <p className="text-xs text-muted-foreground">
                {(value.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled}
            onClick={handleRemove}
          >
            <Trash2 className="mr-1 h-4 w-4" />
            Remove
          </Button>
        </div>
      )}

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
