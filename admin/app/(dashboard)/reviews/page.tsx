"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getPublisherReviews } from "@/lib/api/reviews";
import { queryKeys } from "@/lib/query-keys";

export default function ReviewsPage() {
  const reviewsQuery = useQuery({
    queryKey: queryKeys.reviews.list({}),
    queryFn: () => getPublisherReviews({ limit: 50 }),
  });

  if (reviewsQuery.isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  const reviews = reviewsQuery.data?.items ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Reviews</h1>

      {reviews.length === 0 ? (
        <div className="rounded-md border p-8 text-center text-sm text-muted-foreground">
          No reviews yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <Card key={r._id}>
              <CardContent className="space-y-1 py-4">
                <div className="flex items-center justify-between text-sm font-medium">
                  <span>{r.rating} / 5</span>
                  <span className="text-xs text-muted-foreground">
                    {r.createdAt?.slice(0, 10)}
                  </span>
                </div>
                {r.comment && (
                  <p className="text-sm text-muted-foreground">{r.comment}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
