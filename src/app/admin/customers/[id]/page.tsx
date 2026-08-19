import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Order } from "@/models/Order";
import { setCustomerActiveAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

export default async function CustomerDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectDB();
  const customer = await User.findById(id).lean();
  if (!customer) notFound();
  const orders = await Order.find({ user: id }).sort({ createdAt: -1 }).lean();

  async function toggle() {
    "use server";
    await setCustomerActiveAction(id, !customer!.isActive);
  }

  return (
    <div>
      <h1 className="text-3xl font-semibold">{customer.name}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{customer.email}</p>
      <form action={toggle} className="mt-4">
        <Button type="submit">{customer.isActive ? "Deactivate" : "Activate"}</Button>
      </form>
      <h2 className="mt-8 font-semibold">Orders</h2>
      <ul className="mt-3 space-y-2">
        {orders.map((o) => (
          <li key={o._id.toString()} className="rounded-xl border bg-white p-3 text-sm">
            {o.orderNumber} · {formatCurrency(o.total)} · {o.orderStatus}
          </li>
        ))}
      </ul>
    </div>
  );
}
