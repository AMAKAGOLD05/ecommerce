import { getRevenueSeries, getAdminStats } from "@/lib/queries";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const days = Number((await searchParams).days ?? 30);
  const [stats, series] = await Promise.all([getAdminStats(), getRevenueSeries(days)]);
  return (
    <div>
      <h1 className="text-3xl font-semibold">Analytics</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-muted-foreground">Revenue</p>
          <p className="mt-2 text-2xl font-semibold">{formatCurrency(stats.totalRevenue)}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Orders</p>
          <p className="mt-2 text-2xl font-semibold">{stats.totalOrders}</p>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Avg order value</p>
          <p className="mt-2 text-2xl font-semibold">
            {formatCurrency(stats.totalOrders ? stats.totalRevenue / stats.totalOrders : 0)}
          </p>
        </Card>
      </div>
      <div className="mt-8">
        <RevenueChart data={JSON.parse(JSON.stringify(series))} />
      </div>
    </div>
  );
}
