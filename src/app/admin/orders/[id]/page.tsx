import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { updateOrderStatusAction } from "@/actions/admin";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { OrderStatus, PaymentStatus } from "@/types";

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectDB();
  const order = await Order.findById(id).populate("user", "name email").lean();
  if (!order) notFound();

  async function update(formData: FormData) {
    "use server";
    await updateOrderStatusAction(
      id,
      formData.get("orderStatus") as OrderStatus,
      formData.get("paymentStatus") as PaymentStatus
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-semibold">{order.orderNumber}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{formatCurrency(order.total)}</p>
      <form action={update} className="mt-6 flex max-w-lg flex-col gap-3">
        <select name="orderStatus" defaultValue={order.orderStatus} className="h-10 rounded-lg border px-2">
          {["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select name="paymentStatus" defaultValue={order.paymentStatus} className="h-10 rounded-lg border px-2">
          {["pending", "paid", "failed", "refunded"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <Button>Update status</Button>
      </form>
      <ul className="mt-8 space-y-2">
        {order.items.map((item, i) => (
          <li key={i} className="rounded-xl border bg-white p-3 text-sm">
            {item.name} × {item.quantity} — {formatCurrency(item.price)}
          </li>
        ))}
      </ul>
    </div>
  );
}
