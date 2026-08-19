"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCart, cartSubtotal } from "@/hooks/use-cart";
import { applyCouponAction, placeOrderAction } from "@/actions/orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calcOrderTotals, formatCurrency } from "@/lib/utils";

export default function CheckoutPage() {
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const router = useRouter();
  const [delivery, setDelivery] = useState<"standard" | "express">("standard");
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [pending, setPending] = useState(false);

  const subtotal = cartSubtotal(items);
  const shipping = delivery === "express" ? 18 : 6.99;
  const { tax, total } = calcOrderTotals({ subtotal, shipping, discount });

  async function applyCoupon() {
    const res = await applyCouponAction(couponCode, subtotal);
    if (!res.ok) toast.error(res.message);
    else {
      setDiscount(res.discount);
      toast.success("Coupon applied");
    }
  }

  async function onSubmit(formData: FormData) {
    setPending(true);
    const checkout = {
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      address: formData.get("address"),
      city: formData.get("city"),
      state: formData.get("state"),
      country: formData.get("country"),
      postalCode: formData.get("postalCode"),
      delivery,
      paymentMethod: "mock",
      couponCode: discount ? couponCode : undefined,
    };
    const res = await placeOrderAction({ checkout, items });
    setPending(false);
    if (res?.error) toast.error(res.error);
    else if (res?.orderNumber) {
      clear();
      router.push(`/account/orders/${res.orderNumber}`);
    }
  }

  if (!items.length) {
    return <p className="px-4 py-20 text-center">Your cart is empty.</p>;
  }

  return (
    <form action={onSubmit} className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[1fr_340px]">
      <div className="space-y-8">
        <h1 className="text-3xl font-semibold">Checkout</h1>
        <section className="rounded-2xl border bg-card p-5">
          <h2 className="font-semibold">Customer information</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div><Label htmlFor="firstName">First Name</Label><Input id="firstName" name="firstName" required className="mt-1" /></div>
            <div><Label htmlFor="lastName">Last Name</Label><Input id="lastName" name="lastName" required className="mt-1" /></div>
            <div><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" required className="mt-1" /></div>
            <div><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" required className="mt-1" /></div>
          </div>
        </section>
        <section className="rounded-2xl border bg-card p-5">
          <h2 className="font-semibold">Shipping address</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="md:col-span-2"><Label htmlFor="address">Address</Label><Input id="address" name="address" required className="mt-1" /></div>
            <div><Label htmlFor="city">City</Label><Input id="city" name="city" required className="mt-1" /></div>
            <div><Label htmlFor="state">State</Label><Input id="state" name="state" required className="mt-1" /></div>
            <div><Label htmlFor="country">Country</Label><Input id="country" name="country" required className="mt-1" /></div>
            <div><Label htmlFor="postalCode">Postal Code</Label><Input id="postalCode" name="postalCode" required className="mt-1" /></div>
          </div>
        </section>
        <section className="rounded-2xl border bg-card p-5">
          <h2 className="font-semibold">Delivery</h2>
          <div className="mt-4 space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" checked={delivery === "standard"} onChange={() => setDelivery("standard")} />
              Standard Delivery — {formatCurrency(6.99)}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="radio" checked={delivery === "express"} onChange={() => setDelivery("express")} />
              Express Delivery — {formatCurrency(18)}
            </label>
          </div>
        </section>
        <section className="rounded-2xl border bg-card p-5">
          <h2 className="font-semibold">Payment</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Stripe-ready interface. Development uses Mock Payment only — no real charges.
          </p>
          <div className="mt-4 rounded-xl bg-muted p-4 text-sm">Mock Payment selected</div>
        </section>
      </div>
      <aside className="h-fit rounded-2xl border bg-card p-5">
        <h2 className="font-semibold">Summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatCurrency(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{formatCurrency(shipping)}</dd></div>
          <div className="flex justify-between"><dt>Tax</dt><dd>{formatCurrency(tax)}</dd></div>
          <div className="flex justify-between"><dt>Discount</dt><dd>-{formatCurrency(discount)}</dd></div>
          <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatCurrency(total)}</dd></div>
        </dl>
        <div className="mt-4 flex gap-2">
          <Input placeholder="Coupon code" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} />
          <Button type="button" variant="outline" onClick={applyCoupon}>Apply</Button>
        </div>
        <Button className="mt-5 w-full" disabled={pending}>
          {pending ? "Placing order..." : "Place order"}
        </Button>
      </aside>
    </form>
  );
}
