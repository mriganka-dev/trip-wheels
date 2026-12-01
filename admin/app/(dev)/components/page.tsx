import { notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function DevComponentsPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-6">
      <h1 className="text-2xl font-semibold">Shared Blocks (Dev Only)</h1>

      <section className="space-y-2">
        <h2 className="text-lg font-medium">Skeleton state</h2>
        <div className="space-y-2 rounded-md border p-4">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-medium">Empty state</h2>
        <div className="rounded-md border p-6 text-center text-sm text-muted-foreground">
          No items to show yet.
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-medium">Error state</h2>
        <div className="flex flex-col items-center gap-3 rounded-md border p-6 text-center">
          <p className="text-sm text-destructive">
            Something went wrong. Try again.
          </p>
          <Button type="button" variant="outline" size="sm">
            Try again
          </Button>
        </div>
      </section>
    </div>
  );
}
