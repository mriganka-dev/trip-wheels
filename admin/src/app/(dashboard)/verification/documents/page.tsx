"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Trash2 } from "lucide-react";
import { toast } from "sonner";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FileUpload } from "@/components/shared/file-upload";
import { useAuth } from "@/hooks/use-auth";
import {
  deleteDocument,
  getOwnDocuments,
  uploadDocument,
  uploadSelfie,
} from "@/lib/api/publisher";
import { queryKeys } from "@/lib/query-keys";
import type { DocumentType, VerificationDocument } from "@/types/verification";

const docStatusMap: Record<string, { label: string; variant: "secondary" | "default" | "destructive" }> = {
  pending: { label: "In review", variant: "secondary" },
  approved: { label: "Approved", variant: "default" },
  rejected: { label: "Not approved", variant: "destructive" },
};

function DocumentRow({
  title,
  docType,
  existing,
  locked,
  onUploaded,
}: {
  title: string;
  docType: DocumentType;
  existing?: VerificationDocument;
  locked: boolean;
  onUploaded: () => Promise<void>;
}) {
  const [docNumber, setDocNumber] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusInfo = existing
    ? docStatusMap[existing.status] ?? { label: existing.status, variant: "secondary" as const }
    : null;

  const handleUpload = async () => {
    if (!file) {
      setError("Choose a file first.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await uploadDocument({
        type: docType,
        documentNumber: docNumber.trim(),
        file,
      });
      setFile(null);
      setDocNumber("");
      toast.success(`${title} uploaded.`);
      await onUploaded();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!existing) return;
    setError(null);
    setBusy(true);
    try {
      await deleteDocument(existing._id);
      toast.success(`${title} removed.`);
      await onUploaded();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove document.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-6 flex flex-col gap-4 border-b border-border last:border-b-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-medium text-foreground">{title}</h3>
          {existing?.documentNumberMasked && (
            <p className="text-xs text-muted-foreground">
              Number: {existing.documentNumberMasked}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {statusInfo ? (
            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
          ) : (
            <Badge variant="outline">Not uploaded</Badge>
          )}

          {existing?.file?.url && (
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<a href={existing.file.url} target="_blank" rel="noreferrer" />}
              className="gap-1 text-xs"
            >
              View
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          )}

          {existing && !locked && existing.status !== "approved" && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={handleDelete}
              className="text-destructive hover:text-destructive gap-1 text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </Button>
          )}
        </div>
      </div>

      {existing?.status === "rejected" && existing.remarks && (
        <Alert variant="destructive">
          <AlertDescription>{existing.remarks}</AlertDescription>
        </Alert>
      )}

      {!locked && existing?.status !== "approved" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`doc-num-${docType}`}>Document number</Label>
            <Input
              id={`doc-num-${docType}`}
              value={docNumber}
              onChange={(e) => setDocNumber(e.target.value)}
              placeholder="Enter document number"
              disabled={busy}
            />
          </div>

          <FileUpload kind="document" value={file} onChange={setFile} />

          <div>
            <Button
              type="button"
              size="sm"
              disabled={busy || !file}
              onClick={handleUpload}
            >
              {busy ? "Uploading..." : existing ? "Replace" : "Upload"}
            </Button>
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function VerificationDocumentsPage() {
  const queryClient = useQueryClient();
  const { user, profile, verificationStatus, refetchProfile } = useAuth();
  const isAgent = user?.role === "agent";
  const isLocked = verificationStatus === "pending";

  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [selfieBusy, setSelfieBusy] = useState(false);
  const [selfieError, setSelfieError] = useState<string | null>(null);

  const docsQuery = useQuery({
    queryKey: queryKeys.publisher.documents,
    queryFn: getOwnDocuments,
    enabled: Boolean(user),
    retry: false,
  });

  const docs = docsQuery.data ?? [];
  const refreshDocs = async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.publisher.documents });
  };

  const findDoc = (types: DocumentType[]) =>
    docs.find((d) => types.includes(d.type));

  const handleSelfieUpload = async () => {
    if (!selfieFile) return;
    setSelfieError(null);
    setSelfieBusy(true);
    try {
      await uploadSelfie(selfieFile);
      setSelfieFile(null);
      await refetchProfile();
      toast.success("Selfie with ID uploaded.");
    } catch (err) {
      setSelfieError(err instanceof Error ? err.message : "Could not upload selfie.");
    } finally {
      setSelfieBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Documents" />

      <Card>
        <CardHeader className="border-b border-border flex flex-row items-center justify-between">
          <CardTitle className="text-base">Documents</CardTitle>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/verification" />}
          >
            Back to verification
          </Button>
        </CardHeader>

        <CardContent className="p-0">
          {isAgent ? (
            <>
              <DocumentRow
                title="Owner ID (Aadhar or PAN)"
                docType="aadhar"
                existing={findDoc(["aadhar", "pan"])}
                locked={isLocked}
                onUploaded={refreshDocs}
              />
              <DocumentRow
                title="GST certificate"
                docType="gst_certificate"
                existing={findDoc(["gst_certificate"])}
                locked={isLocked}
                onUploaded={refreshDocs}
              />
              <DocumentRow
                title="Business registration"
                docType="business_registration"
                existing={findDoc(["business_registration"])}
                locked={isLocked}
                onUploaded={refreshDocs}
              />
            </>
          ) : (
            <>
              <DocumentRow
                title="Personal ID (Aadhar or driving license)"
                docType="aadhar"
                existing={findDoc(["aadhar", "driving_license"])}
                locked={isLocked}
                onUploaded={refreshDocs}
              />

              <div className="p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-medium text-foreground">
                      Selfie with ID
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Recommended: selfie holding your ID next to the vehicle.
                    </p>
                  </div>
                  <Badge variant={profile?.selfieWithId?.url ? "default" : "outline"}>
                    {profile?.selfieWithId?.url ? "Uploaded" : "Not uploaded"}
                  </Badge>
                </div>

                {!isLocked && (
                  <div className="flex flex-col gap-3 max-w-md">
                    <FileUpload
                      kind="photo"
                      value={selfieFile}
                      onChange={setSelfieFile}
                    />
                    <div>
                      <Button
                        type="button"
                        size="sm"
                        disabled={selfieBusy || !selfieFile}
                        onClick={handleSelfieUpload}
                      >
                        {selfieBusy ? "Uploading..." : "Upload"}
                      </Button>
                    </div>
                  </div>
                )}

                {selfieError && (
                  <p className="text-xs text-destructive" role="alert">
                    {selfieError}
                  </p>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
