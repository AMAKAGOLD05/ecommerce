import Link from "next/link";
import { auth } from "@/lib/auth";
import { getUserOrders } from "@/lib/queries";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user) return null;
  const orders = await getUserOrders(session.user.id);

  return (
    <div>
      <h1 className="text-3xl font-semibold">My Orders</h1>
      <div className="mt-6 overflow-x-auto rounded-2xl border">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="p-3">Order Number</th>
              <th>Date</th>
              <th>Items</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id.toString()} className="border-t">
                <td className="p-3">{o.orderNumber}</td>
                <td>{format(new Date(o.createdAt), "MMM d, yyyy")}</td>
                <td>{o.items.length}</td>
                <td>{formatCurrency(o.total)}</td>
                <td className="capitalize">{o.paymentStatus}</td>
                <td className="capitalize">{o.orderStatus}</td>
                <td className="p-3">
                  <Link className="underline" href={`/account/orders/${o.orderNumber}`}>
                    Details
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
