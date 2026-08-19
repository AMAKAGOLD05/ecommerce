import { Suspense } from "react";
import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="px-4 py-16 text-center">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
