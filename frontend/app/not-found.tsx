import Link from "next/link";
import { Container } from "@/components/layout/container";
import { ArrowRight } from "lucide-react";

export const metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="py-24">
      <Container size="narrow">
        <div className="text-center">
          <p className="text-sm font-semibold tracking-wider text-(--brand)">
            404
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-(--ink)">
            Page not found
          </h1>
          <p className="mt-3 text-base text-(--ink-soft) max-w-md mx-auto">
            The page you requested could not be found. It may have been moved, or the link may be outdated.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center font-semibold text-sm h-14 px-7 rounded-[14px] bg-(--brand) text-white hover:bg-(--brand-dark) transition-colors gap-3 select-none"
            >
              <span>Back to home</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}
