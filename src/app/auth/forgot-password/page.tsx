import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
      <h1 className="text-3xl font-semibold">Reset password</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Enter your email and we will send reset instructions. Email delivery is not enabled in this development build.
      </p>
      <form className="mt-8 space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required className="mt-1" />
        </div>
        <Button className="w-full">Send reset link</Button>
      </form>
    </div>
  );
}
