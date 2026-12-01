"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { FileUpload } from "@/components/shared/file-upload";
import { StatusBadge } from "@/components/shared/status-badge";
import { useAuth } from "@/hooks/use-auth";
import {
  deleteDocument,
  getOwnDocuments,
  getOwnProfile,
  uploadDocument,
  uploadSelfie,
} from "@/lib/api/publisher";
import { queryKeys } from "@/lib/query-keys";
import type { DocumentType } from "@/types/verification";
import { toast } from "sonner";

export default function VerificationDocumentsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isIndividual = user?.role === "individual";

  const [selectedDocType, setSelectedDocType] = useState<DocumentType>("aadhar");
  const [documentNumber, setDocumentNumber] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);

  const profileQuery = useQuery({
    queryKey: queryKeys.publisher.profile,
    queryFn: getOwnProfile,
  });

  const docsQuery = useQuery({
    queryKey: queryKeys.publisher.documents,
    queryFn: getOwnDocuments,
  });

  const uploadMutation = useMutation({
    mutationFn: uploadDocument,
    onSuccess: () => {
      toast.success("Document uploaded.");
      setDocFile(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.publisher.documents });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    },
  });

  const selfieMutation = useMutation({
    mutationFn: uploadSelfie,
    onSuccess: () => {
      toast.success("Selfie uploaded.");
      setSelfieFile(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.publisher.profile });
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Selfie upload failed.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteDocument,
    onSuccess: () => {
      toast.success("Document removed.");
      void queryClient.invalidateQueries({ queryKey: queryKeys.publisher.documents });
    },
  });

  if (docsQuery.isLoading || profileQuery.isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  const locked = profileQuery.data?.verificationStatus === "pending";
  const docs = docsQuery.data ?? [];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Documents</h1>
        <Button variant="outline" size="sm" render={<Link href="/verification" />}>
          Back to Verification
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload document</CardTitle>
          <CardDescription>
            {isIndividual
              ? "Upload your personal ID (Aadhar or driving license)."
              : "Upload Owner ID (Aadhar or PAN) and business registration or GST certificate."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <select
            value={selectedDocType}
            onChange={(e) => setSelectedDocType(e.target.value as DocumentType)}
            disabled={locked}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
          >
            <option value="aadhar">Aadhar</option>
            {!isIndividual && <option value="pan">PAN</option>}
            {!isIndividual && <option value="gst_certificate">GST certificate</option>}
            {!isIndividual && <option value="business_registration">Business registration</option>}
            {isIndividual && <option value="driving_license">Driving license</option>}
          </select>

          <div className="space-y-1.5">
            <Label htmlFor="doc-number">Document number</Label>
            <Input
              id="doc-number"
              value={documentNumber}
              onChange={(e) => setDocumentNumber(e.target.value)}
              placeholder="Enter document number"
              disabled={locked || uploadMutation.isPending}
              required
            />
          </div>

          <FileUpload
            kind="document"
            value={docFile}
            onChange={setDocFile}
            disabled={locked || uploadMutation.isPending}
          />

          <Button
            disabled={!docFile || !documentNumber.trim() || locked || uploadMutation.isPending}
            onClick={() => {
              if (!docFile || !documentNumber.trim()) return;
              uploadMutation.mutate({
                type: selectedDocType,
                documentNumber: documentNumber.trim(),
                file: docFile,
              });
            }}
          >
            {uploadMutation.isPending ? "Uploading..." : "Upload document"}
          </Button>
        </CardContent>
      </Card>

      {isIndividual && (
        <Card>
          <CardHeader>
            <CardTitle>Selfie with ID</CardTitle>
            <CardDescription>
              Upload a selfie holding your ID next to your vehicle.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FileUpload
              kind="photo"
              value={selfieFile}
              onChange={setSelfieFile}
              disabled={locked || selfieMutation.isPending}
            />
            <Button
              disabled={!selfieFile || locked || selfieMutation.isPending}
              onClick={() => {
                if (!selfieFile) return;
                selfieMutation.mutate(selfieFile);
              }}
            >
              {selfieMutation.isPending ? "Uploading..." : "Upload selfie"}
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Uploaded documents</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {docs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No documents uploaded yet.</p>
          ) : (
            docs.map((doc) => (
              <div
                key={doc._id}
                className="flex items-center justify-between gap-3 border-b pb-3 last:border-b-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-medium">{doc.type}</p>
                  {doc.remarks && (
                    <p className="text-xs text-destructive">{doc.remarks}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    label={doc.status ?? "in_review"}
                    tone={
                      doc.status === "approved"
                        ? "primary"
                        : doc.status === "rejected"
                          ? "destructive"
                          : "warning"
                    }
                  />
                  {!locked && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteMutation.mutate(doc._id)}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
