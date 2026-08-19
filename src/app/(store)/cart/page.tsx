"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart, cartSubtotal } from "@/hooks/use-cart";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { calcOrderTotals } from "@/lib/utils";

export default function CartPage() {
  const { items, removeItem, updateQty } = useCart();
  const subtotal = cartSubtotal(items);
  const { tax, total } = calcOrderTotals({ subtotal, shipping: items.length ? 6.99 : 0, discount: 0 });

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">Your cart is empty</h1>
        <Button asChild className="mt-6">
          <Link href="/shop">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[1fr_320px]">
      <div>
        <h1 className="text-3xl font-semibold">Cart</h1>
        <ul className="mt-6 space-y-4">
          {items.map((item) => (
            <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 rounded-2xl border bg-card p-4">
              <div className="relative h-24 w-24 overflow-hidden rounded-xl">
                <Image src={item.image} alt={item.name} fill className="object-cover" />
              </div>
              <div className="flex-1">
                <Link href={`/products/${item.slug}`} className="font-medium">
                  {item.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {formatCurrency(item.price)} {item.size} {item.color}
                </p>
                <div className="mt-2 flex items-center gap-3">
                  <label className="sr-only" htmlFor={`qty-${item.productId}`}>
                    Quantity
                  </label>
                  <input
                    id={`qty-${item.productId}`}
                    type="number"
                    min={1}
                    max={item.stock}
                    value={item.quantity}
                    onChange={(e) => updateQty(item.productId, Number(e.target.value), item.size, item.color)}
                    className="h-9 w-16 rounded-lg border px-2"
                  />
                  <button
                    className="text-sm underline"
                    onClick={() => removeItem(item.productId, item.size, item.color)}
                  >
                    Remove
                  </button>
                </div>
              </div>
              <p className="font-medium">{formatCurrency(item.price * item.quantity)}</p>
            </li>
          ))}
        </ul>
      </div>
      <aside className="h-fit rounded-2xl border bg-card p-5">
        <h2 className="font-semibold">Order summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatCurrency(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{formatCurrency(6.99)}</dd></div>
          <div className="flex justify-between"><dt>Tax</dt><dd>{formatCurrency(tax)}</dd></div>
          <div className="flex justify-between"><dt>Discount</dt><dd>{formatCurrency(0)}</dd></div>
          <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatCurrency(total)}</dd></div>
        </dl>
        <Button asChild className="mt-5 w-full" variant="outline">
          <Link href="/shop">Continue Shopping</Link>
        </Button>
        <Button asChild className="mt-2 w-full">
          <Link href="/checkout">Proceed to Checkout</Link>
        </Button>
      </aside>
    </div>
  );
}
