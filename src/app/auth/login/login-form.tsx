"use client";

import { useState } from "react";
import Link from "next/link";
import { loginAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSearchParams } from "next/navigation";

export default function LoginForm() {
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  async function action(formData: FormData) {
    const res = await loginAction(formData);
    if (res?.error) setError(res.error);
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <h1 className="text-3xl font-semibold">Welcome back</h1>
      <p className="mt-2 text-sm text-muted-foreground">Sign in to ShopHub</p>
      <form action={action} className="mt-8 space-y-4">
        <input type="hidden" name="callbackUrl" value={params.get("callbackUrl") ?? "/account"} />
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required className="mt-1" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required className="mt-1" />
        </div>
        <Button className="w-full">Sign in</Button>
      </form>
      <p className="mt-4 text-sm">
        <Link href="/auth/forgot-password" className="underline">Forgot password?</Link>
      </p>
      <p className="mt-2 text-sm">
        New here? <Link href="/auth/register" className="underline">Create an account</Link>
      </p>
    </div>
  );
}
