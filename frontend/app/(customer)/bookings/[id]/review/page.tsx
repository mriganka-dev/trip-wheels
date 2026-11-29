"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { getBookingById } from "@/lib/api/bookings";
import { createBookingReview } from "@/lib/api/reviews";
import { queryKeys } from "@/lib/query-keys";
import type { Review } from "@/types/review";
import { Rating, RatingInput } from "@/components/ui/rating";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

interface ReviewPageProps {
  params: Promise<{ id: string }>;
}

const AVAILABLE_TAGS = [
  "Clean vehicle",
  "Smooth ride",
  "Accurate pickup",
  "Responsive owner",
  "Good condition",
  "Well maintained",
  "Great mileage",
];

const STAR_LABELS: Record<number, string> = {
  1: "1 star - Poor",
  2: "2 stars - Fair",
  3: "3 stars - Good",
  4: "4 stars - Very good",
  5: "5 stars - Excellent",
};

export default function BookingReviewPage({ params }: ReviewPageProps) {
  const { id } = use(params);
  const router = useRouter();
  const queryClient = useQueryClient();

  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [submittedReview, setSubmittedReview] = useState<Review | null>(null);
  const [now] = useState(() => Date.now());

  const {
    data: booking,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.bookings.detail(id),
    queryFn: () => getBookingById(id),
  });

  const mutation = useMutation({
    mutationFn: (payload: { rating: number; comment?: string; tags?: string[] }) =>
      createBookingReview(id, payload),
    onSuccess: (data) => {
      setSubmittedReview(data);
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.detail(id) });
    },
  });

  if (isLoading) {
    return (
      <div className="py-8 sm:py-12">
        <Container size="default">
          <Skeleton className="h-6 w-36 mb-4 rounded-[12px]" />
          <Skeleton className="h-48 w-full max-w-xl rounded-[24px]" />
        </Container>
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="py-12">
        <Container size="default">
          <ErrorState
            title="Booking not found"
            message={error instanceof Error ? error.message : "Unable to load booking details."}
            onRetry={() => router.push("/bookings")}
          />
        </Container>
      </div>
    );
  }

  const { status, vehicle, assignedVehicle, updatedAt, endAt } = booking;
  const activeVehicle = assignedVehicle || vehicle;

  // Window calculation: 14 days from endAt / updatedAt
  const completedTimestamp = new Date(endAt || updatedAt || "").getTime();
  const daysSinceCompletion = (now - completedTimestamp) / (1000 * 60 * 60 * 24);
  const isWindowExpired = daysSinceCompletion > 14;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) return;

    mutation.mutate({
      rating,
      comment: comment.trim() || undefined,
      tags: selectedTags.length > 0 ? selectedTags : undefined,
    });
  };

  return (
    <div className="py-8 sm:py-12">
      <Container size="default">
        <div className="mb-4">
          <Link
            href={`/bookings/${id}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-(--brand) hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Booking {booking.bookingCode}
          </Link>
        </div>

        <div className="max-w-xl">
          <header className="mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-(--ink-soft)">
              Trip Feedback
            </span>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-(--ink) tracking-tight">
              Leave a Review
            </h1>
            <p className="mt-1 text-sm text-(--ink-soft)">
              {activeVehicle.brand} {activeVehicle.model} ({activeVehicle.year})
            </p>
          </header>

          {/* If already submitted */}
          {submittedReview ? (
            <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none space-y-5">
              <div className="flex items-center gap-2.5 text-emerald-800">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                <h2 className="text-lg font-bold text-(--ink)">
                  Thank you for your review!
                </h2>
              </div>

              <div className="rounded-[16px] bg-white p-5 shadow-2xs space-y-3">
                <div className="flex items-center gap-2">
                  <Rating score={submittedReview.rating} size="md" />
                  <span className="text-xs font-bold text-(--ink)">
                    {submittedReview.rating} out of 5
                  </span>
                </div>

                {submittedReview.comment && (
                  <p className="text-sm text-(--ink) leading-relaxed">
                    &quot;{submittedReview.comment}&quot;
                  </p>
                )}

                {submittedReview.tags && submittedReview.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {submittedReview.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-(--surface) px-2.5 py-1 text-xs font-medium text-(--ink)"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2">
                <Link href={`/bookings/${id}`}>
                  <Button variant="primary" size="md">
                    Return to Booking Details
                  </Button>
                </Link>
              </div>
            </div>
          ) : status !== "completed" ? (
            /* Not completed check */
            <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
              <h2 className="text-lg font-bold text-(--ink)">
                Review Not Yet Available
              </h2>
              <p className="mt-1 text-sm text-(--ink-soft) leading-relaxed">
                Reviews can only be submitted after your trip has been marked as completed.
              </p>
              <div className="mt-5">
                <Link href={`/bookings/${id}`}>
                  <Button variant="secondary" size="sm">
                    Back to Booking
                  </Button>
                </Link>
              </div>
            </div>
          ) : isWindowExpired ? (
            /* Window expired check */
            <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
              <h2 className="text-lg font-bold text-(--ink)">
                Review Window Expired
              </h2>
              <p className="mt-1 text-sm text-(--ink-soft) leading-relaxed">
                The 14-day review window for this trip has closed. Reviews cannot be submitted after 14 days of trip completion.
              </p>
              <div className="mt-5">
                <Link href={`/bookings/${id}`}>
                  <Button variant="secondary" size="sm">
                    Back to Booking
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            /* Review Form */
            <form
              onSubmit={handleSubmit}
              className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none space-y-6"
            >
              {/* Star Rating as accessible radio group */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-(--ink-soft) mb-3">
                  Overall Experience (Rating)
                </label>
                <RatingInput
                  value={rating}
                  onChange={setRating}
                  hoverValue={hoverRating}
                  onHoverChange={setHoverRating}
                  labels={STAR_LABELS}
                />
              </div>

              {/* Tag selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-(--ink-soft) mb-2.5">
                  Highlights (optional)
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_TAGS.map((tag) => {
                    const isSelected = selectedTags.includes(tag);
                    return (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                          isSelected
                            ? "bg-(--brand) text-white border-(--brand)"
                            : "bg-white border-(--line) text-(--ink) hover:border-(--ink-soft)"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Comment */}
              <div>
                <div className="flex justify-between items-baseline mb-2">
                  <label
                    htmlFor="review-comment"
                    className="text-xs font-bold uppercase tracking-wider text-(--ink-soft)"
                  >
                    Your Feedback (optional)
                  </label>
                  <span className="text-[11px] text-(--ink-soft)">
                    {comment.length} / 1000 characters
                  </span>
                </div>
                <Textarea
                  id="review-comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  maxLength={1000}
                  rows={4}
                  placeholder="Share details about the vehicle cleanliness, handover experience, and driving performance..."
                />
              </div>

              {mutation.isError && (
                <div className="rounded-[16px] border border-red-200 bg-red-50 p-4 text-xs text-red-800">
                  {mutation.error instanceof Error
                    ? mutation.error.message
                    : "Failed to submit review. Please try again."}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="quiet"
                  onClick={() => router.push(`/bookings/${id}`)}
                  disabled={mutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={mutation.isPending}
                >
                  Submit Review
                </Button>
              </div>
            </form>
          )}
        </div>
      </Container>
    </div>
  );
}
