"use client";

import OverviewTab from "@/components/dashboards/modern/overview-tab";
import ProjectsOrders from "@/components/dashboards/modern/projects-orders";
import {
  KeyInsightsCard,
  FleetTrustCard,
} from "@/components/dashboards/modern/today-summary-cards";

const ModernDashboard = () => {
  return (
    <div className="grid grid-cols-12 gap-5">
      <div className="lg:col-span-8 col-span-12">
        <OverviewTab />
      </div>
      <div className="lg:col-span-4 col-span-12">
        <KeyInsightsCard />
      </div>
      <div className="lg:col-span-8 col-span-12">
        <ProjectsOrders />
      </div>
      <div className="lg:col-span-4 col-span-12">
        <FleetTrustCard />
      </div>
    </div>
  );
};

export default ModernDashboard;
