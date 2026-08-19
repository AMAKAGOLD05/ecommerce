import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";

export default async function AdminOrders({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const sp = await searchParams;
  await connectDB();
  const query: Record<string, unknown> = {};
  if (sp.q) query.orderNumber = new RegExp(sp.q, "i");
  if (sp.status) query.orderStatus = sp.status;
  const orders = await Order.find(query).populate("user", "name email").sort({ createdAt: -1 }).lean();

  return (
    <div>
      <h1 className="text-3xl font-semibold">Orders</h1>
      <form className="mt-4 flex gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Search order #" className="h-10 rounded-lg border px-3 text-sm" />
        <select name="status" defaultValue={sp.status} className="h-10 rounded-lg border px-2 text-sm">
          <option value="">All</option>
          {["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button className="rounded-full border px-4 text-sm">Filter</button>
      </form>
      <div className="mt-6 overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="p-3">Order</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              const user = o.user as { name?: string };
              return (
                <tr key={o._id.toString()} className="border-t">
                  <td className="p-3">{o.orderNumber}</td>
                  <td>{user?.name}</td>
                  <td>{format(new Date(o.createdAt), "MMM d, yyyy")}</td>
                  <td>{formatCurrency(o.total)}</td>
                  <td>{o.paymentStatus}</td>
                  <td>{o.orderStatus}</td>
                  <td className="p-3">
                    <Link className="underline" href={`/admin/orders/${o._id}`}>
                      Manage
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
