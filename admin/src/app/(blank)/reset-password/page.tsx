import { Suspense } from "react";
import BoxedResetPwd from "@/views/auth/auth2/reset-password";

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <BoxedResetPwd />
    </Suspense>
  );
}
