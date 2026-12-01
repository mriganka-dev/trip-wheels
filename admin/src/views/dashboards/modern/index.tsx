"use client";

import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import OverviewTab from "@/components/dashboards/modern/overview-tab";
import ProjectsOrders from "@/components/dashboards/modern/projects-orders";
import {
  KeyInsightsCard,
  TodayStatCards,
  FleetTrustCard,
} from "@/components/dashboards/modern/today-summary-cards";
import { useAuth } from "@/hooks/use-auth";
import { getVerificationStatusMeta } from "@/lib/constants";

const ModernDashboard = () => {
  const { verificationStatus } = useAuth();
  const isApproved = verificationStatus === "approved";
  const statusMeta = getVerificationStatusMeta(verificationStatus);

  return (
    <div className="flex flex-col gap-5">
      {!isApproved && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Verification: {statusMeta.label}</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
            <span>Complete your verification to list vehicles and accept bookings.</span>
            <Button
              size="sm"
              variant="outline"
              nativeButton={false}
              render={<Link href="/verification" />}
            >
              Open Verification
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-12 gap-5">
        <div className="lg:col-span-8 col-span-12">
          <OverviewTab />
        </div>
        <div className="lg:col-span-4 col-span-12">
          <KeyInsightsCard />
        </div>
      </div>

      <TodayStatCards />

      <div className="grid grid-cols-12 gap-5">
        <div className="lg:col-span-8 col-span-12">
          <ProjectsOrders />
        </div>
        <div className="lg:col-span-4 col-span-12">
          <FleetTrustCard />
        </div>
      </div>
    </div>
  );
};

export default ModernDashboard;
