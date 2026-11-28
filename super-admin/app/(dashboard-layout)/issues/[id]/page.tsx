import type { Metadata } from "next";
import { IssueDetailClient } from "./issue-detail-client";

export const metadata: Metadata = {
  title: "Issue details",
};

export default async function IssueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <IssueDetailClient issueId={id} />;
}
