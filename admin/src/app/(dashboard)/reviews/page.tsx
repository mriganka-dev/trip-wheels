"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTableShell, type DataTableColumn } from "@/components/shared/data-table-shell";
import { useAuth } from "@/hooks/use-auth";
import { getPublisherReviews } from "@/lib/api/reviews";
import { queryKeys } from "@/lib/query-keys";
import { formatDate } from "@/lib/format";
import type { Review } from "@/types/review";

export default function ReviewsPage() {
  const { profile } = useAuth();
  const [page, setPage] = useState(1);

  const publisherId = profile?._id ?? "";

  const reviewsQuery = useQuery({
    queryKey: queryKeys.reviews.publisher(publisherId, { page, limit: 20 }),
    queryFn: () => getPublisherReviews(publisherId, { page, limit: 20 }),
    enabled: Boolean(publisherId),
    retry: false,
  });

  const reviews = reviewsQuery.data?.items ?? [];
  const totalItems = reviewsQuery.data?.totalItems ?? 0;

  const columns: DataTableColumn<Review>[] = [
    {
      key: "customer",
      header: "Customer",
      cell: (r) => <span className="font-medium">{r.reviewer?.fullName || "Customer"}</span>,
    },
    {
      key: "vehicle",
      header: "Vehicle",
      cell: (r) =>
        r.vehicle ? `${r.vehicle.brand} ${r.vehicle.model}` : "-",
    },
    {
      key: "rating",
      header: "Rating",
      cell: (r) => (
        <div className="inline-flex items-center gap-1">
          {Array.from({ length: r.rating }).map((_, idx) => (
            <Star
              key={idx}
              className="h-3.5 w-3.5 fill-warning text-warning"
            />
          ))}
        </div>
      ),
    },
    {
      key: "comment",
      header: "Comment",
      cell: (r) => <span className="max-w-md line-clamp-2">{r.comment || "-"}</span>,
    },
    {
      key: "date",
      header: "Date",
      cell: (r) => formatDate(r.createdAt),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Reviews" />

      <Card>
        <CardHeader className="border-b border-border">
          <CardTitle className="text-base">Reviews</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <DataTableShell
            columns={columns}
            data={reviews}
            rowKey={(r) => r._id}
            isLoading={reviewsQuery.isLoading}
            isError={reviewsQuery.isError}
            onRetry={() => reviewsQuery.refetch()}
            emptyMessage="No reviews yet."
            page={page}
            limit={20}
            totalItems={totalItems}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>
    </div>
  );
}
