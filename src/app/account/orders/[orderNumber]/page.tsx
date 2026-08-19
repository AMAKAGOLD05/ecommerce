import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getOrderByNumber } from "@/lib/queries";
import { formatCurrency } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const steps: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered"];

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const session = await auth();
  if (!session?.user) return null;
  const { orderNumber } = await params;
  const order = await getOrderByNumber(orderNumber, session.user.id);
  if (!order) notFound();
  const current = steps.indexOf(order.orderStatus as OrderStatus);

  return (
    <div>
      <h1 className="text-3xl font-semibold">Order {order.orderNumber}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {formatCurrency(order.total)} · {order.paymentStatus}
      </p>
      {order.orderStatus !== "cancelled" ? (
        <ol className="mt-8 grid gap-3 md:grid-cols-5">
          {steps.map((step, i) => (
            <li
              key={step}
              className={`rounded-xl border p-3 text-center text-sm capitalize ${i <= current ? "bg-primary text-primary-foreground" : "bg-card"}`}
            >
              {step === "pending" ? "Order Placed" : step}
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-6 text-sm">This order was cancelled.</p>
      )}
      <ul className="mt-8 space-y-3">
        {order.items.map((item, i) => (
          <li key={i} className="flex justify-between rounded-xl border bg-card p-3 text-sm">
            <span>
              {item.name} × {item.quantity}
            </span>
            <span>{formatCurrency(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
