import { Suspense } from "react";
import BoxedTwoStep from "@/views/auth/auth2/two-steps";

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <BoxedTwoStep />
    </Suspense>
  );
}
