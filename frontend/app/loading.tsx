import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function RootLoading() {
  return (
    <main className="py-12">
      <Container>
        <div className="flex flex-col gap-8">
          <div className="space-y-3">
            <Skeleton className="h-10 w-72 rounded-[14px]" />
            <Skeleton className="h-5 w-96 max-w-full rounded-[10px]" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            <Skeleton className="h-56 w-full rounded-[24px]" />
            <Skeleton className="h-56 w-full rounded-[24px]" />
            <Skeleton className="h-56 w-full rounded-[24px]" />
          </div>
        </div>
      </Container>
    </main>
  );
}
