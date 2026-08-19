"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createReviewAction } from "@/actions/reviews";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function ReviewForm({ productId }: { productId: string }) {
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    const res = await createReviewAction(formData);
    setPending(false);
    if (res.error) toast.error(res.error);
    else toast.success(res.success);
  }

  return (
    <form action={onSubmit} className="mt-4 space-y-3 rounded-2xl border bg-card p-4">
      <input type="hidden" name="productId" value={productId} />
      <div>
        <Label htmlFor="rating">Rating</Label>
        <select id="rating" name="rating" className="mt-1 h-10 w-full rounded-lg border px-2" defaultValue="5">
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} stars
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="comment">Review</Label>
        <Textarea id="comment" name="comment" required className="mt-1" />
      </div>
      <Button disabled={pending}>{pending ? "Submitting..." : "Submit review"}</Button>
    </form>
  );
}
