import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent } from "@/components/ui/card";

export default function SchedulePage() {
  return (
    <div className="flex flex-col gap-4">
      <BreadcrumbComp title="Schedule" />
      <Card>
        <CardContent className="p-6 text-sm text-muted-foreground">
          This page is built in a later step.
        </CardContent>
      </Card>
    </div>
  );
}
