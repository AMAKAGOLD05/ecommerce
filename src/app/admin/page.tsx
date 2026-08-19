import Link from "next/link";
import { getAdminStats, getRevenueSeries, getTopProducts } from "@/lib/queries";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { format } from "date-fns";

export default async function AdminHome({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const sp = await searchParams;
  const days = Number(sp.days ?? 30);
  await connectDB();
  const [stats, series, top, recent] = await Promise.all([
    getAdminStats(),
    getRevenueSeries(days),
    getTopProducts(),
    Order.find().populate("user", "name email").sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  return (
    <div>
      <h1 className="text-3xl font-semibold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card><p className="text-sm text-muted-foreground">Total Revenue</p><p className="mt-2 text-2xl font-semibold">{formatCurrency(stats.totalRevenue)}</p></Card>
        <Card><p className="text-sm text-muted-foreground">Total Orders</p><p className="mt-2 text-2xl font-semibold">{stats.totalOrders}</p></Card>
        <Card><p className="text-sm text-muted-foreground">Total Customers</p><p className="mt-2 text-2xl font-semibold">{stats.totalCustomers}</p></Card>
        <Card><p className="text-sm text-muted-foreground">Total Products</p><p className="mt-2 text-2xl font-semibold">{stats.totalProducts}</p></Card>
        <Card><p className="text-sm text-muted-foreground">Pending Orders</p><p className="mt-2 text-2xl font-semibold">{stats.pendingOrders}</p></Card>
        <Card><p className="text-sm text-muted-foreground">Low Stock</p><p className="mt-2 text-2xl font-semibold">{stats.lowStock}</p></Card>
      </div>
      <div className="mt-8">
        <RevenueChart data={JSON.parse(JSON.stringify(series))} />
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <div className="overflow-x-auto rounded-2xl border bg-white">
          <h2 className="p-4 font-semibold">Recent orders</h2>
          <table className="w-full text-left text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="p-3">Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {recent.map((o) => {
                const user = o.user as { name?: string };
                return (
                  <tr key={o._id.toString()} className="border-t">
                    <td className="p-3">{o.orderNumber}</td>
                    <td>{user?.name}</td>
                    <td>{format(new Date(o.createdAt), "MMM d")}</td>
                    <td>{formatCurrency(o.total)}</td>
                    <td className="capitalize">{o.paymentStatus}</td>
                    <td className="capitalize">{o.orderStatus}</td>
                    <td className="p-3">
                      <Link className="underline" href={`/admin/orders/${o._id}`}>
                        View
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="overflow-x-auto rounded-2xl border bg-white">
          <h2 className="p-4 font-semibold">Top products</h2>
          <table className="w-full text-left text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="p-3">Product</th>
                <th>Sales</th>
                <th>Revenue</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {top.map((p) => (
                <tr key={String(p._id)} className="border-t">
                  <td className="p-3">{p.name}</td>
                  <td>{p.sales}</td>
                  <td>{formatCurrency(p.revenue)}</td>
                  <td>{p.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
