import type { Metadata } from "next";
import { VerificationReviewClient } from "./verification-review-client";

export const metadata: Metadata = {
  title: "Verification review",
};

export default async function VerificationReviewPage({
  params,
}: {
  params: Promise<{ publisherId: string }>;
}) {
  const { publisherId } = await params;
  return <VerificationReviewClient publisherId={publisherId} />;
}
