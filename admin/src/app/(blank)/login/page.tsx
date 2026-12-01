import { Suspense } from "react";
import Login2 from "@/views/auth/auth2/login";

export default function LoginPage() {
  return (
    <Suspense>
      <Login2 />
    </Suspense>
  );
}
