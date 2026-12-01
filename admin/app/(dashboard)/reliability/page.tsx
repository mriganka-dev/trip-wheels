"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DetailRow } from "@/components/shared/detail-row";
import { getOwnProfile } from "@/lib/api/publisher";
import { queryKeys } from "@/lib/query-keys";

export default function ReliabilityPage() {
  const profileQuery = useQuery({
    queryKey: queryKeys.publisher.profile,
    queryFn: getOwnProfile,
  });

  if (profileQuery.isLoading) {
    return <Skeleton className="h-48 w-full" />;
  }

  const rel = profileQuery.data?.reliability;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Reliability</h1>

      <Card>
        <CardHeader>
          <CardTitle>Score summary</CardTitle>
        </CardHeader>
        <CardContent>
          <DetailRow label="Reliability score" value={rel?.score ?? "-"} />
          <DetailRow label="Tier" value={rel?.tier ?? "-"} />
          <DetailRow label="Total bookings" value={rel?.totalBookings ?? 0} />
          <DetailRow label="Cancellations" value={rel?.cancellations ?? 0} />
        </CardContent>
      </Card>
    </div>
  );
}
