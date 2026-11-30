import React from "react";
import { Wordmark } from "@/components/layout/wordmark";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-(--surface) flex flex-col justify-center items-center py-12 px-4 sm:px-6">
      <div className="mb-8">
        <Wordmark variant="solid" />
      </div>
      <div className="w-full max-w-[480px]">
        {children}
      </div>
    </div>
  );
}
