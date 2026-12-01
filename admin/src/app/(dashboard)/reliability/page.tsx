"use client";

import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DetailRow } from "@/components/shared/detail-row";
import { useAuth } from "@/hooks/use-auth";

export default function ReliabilityPage() {
  const { profile } = useAuth();
  const rel = profile?.reliability;

  const counters = [
    { label: "Requests received", value: rel?.requestsReceived ?? 0 },
    { label: "Accepted", value: rel?.accepted ?? 0 },
    { label: "Rejected", value: rel?.rejected ?? 0 },
    { label: "Expired", value: rel?.expired ?? 0 },
    { label: "Completed", value: rel?.completed ?? 0 },
    { label: "Cancelled after confirmation", value: rel?.cancelledAfterConfirm ?? 0 },
    { label: "No shows", value: rel?.noShows ?? 0 },
    { label: "Late disclosures", value: rel?.lateDisclosures ?? 0 },
    { label: "Missed confirmations", value: rel?.missedConfirmations ?? 0 },
    { label: "Upheld issues", value: rel?.issuesUpheld ?? 0 },
    {
      label: "Average response time",
      value:
        rel?.avgResponseMinutes !== undefined
          ? `${Math.round(rel.avgResponseMinutes)} min`
          : "-",
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Your reliability score" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card>
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">Your reliability score</CardTitle>
          </CardHeader>
          <CardContent className="p-6 flex flex-col gap-2">
            <p className="text-4xl font-semibold tabular-nums">
              {rel?.score !== undefined ? `${rel.score}%` : "-"}
            </p>
            <p className="text-xs text-muted-foreground">
              A higher score helps your vehicles appear higher in search results. A low score can lead to a warning and a review by our team.
            </p>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-base">What affects your score</CardTitle>
          </CardHeader>
          <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <h3 className="font-semibold mb-2">Raises your score</h3>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                <li>Replying to requests in time</li>
                <li>Confirming vehicles on time</li>
                <li>Completing trips smoothly</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Lowers your score</h3>
              <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                <li>Letting requests expire</li>
                <li>Cancelling confirmed bookings</li>
                <li>Missing the 24-hour confirmation</li>
                <li>Reporting unavailability late</li>
                <li>An issue upheld against you</li>
                <li>Not telling the customer a vehicle is unavailable</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="border-b border-border">
          <CardTitle className="text-base">Activity counters</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {counters.map((c) => (
            <DetailRow key={c.label} label={c.label} value={c.value} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
