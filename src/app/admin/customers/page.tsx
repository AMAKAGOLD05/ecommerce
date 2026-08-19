import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Order } from "@/models/Order";
import { format } from "date-fns";

export default async function AdminCustomers({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  await connectDB();
  const query: Record<string, unknown> = { role: "customer" };
  if (sp.q) query.$or = [{ name: new RegExp(sp.q, "i") }, { email: new RegExp(sp.q, "i") }];
  const customers = await User.find(query).lean();
  const spent = await Order.aggregate([
    { $match: { paymentStatus: "paid" } },
    { $group: { _id: "$user", total: { $sum: "$total" }, count: { $sum: 1 } } },
  ]);
  const map = new Map(spent.map((s) => [s._id.toString(), s]));

  return (
    <div>
      <h1 className="text-3xl font-semibold">Customers</h1>
      <form className="mt-4">
        <input name="q" defaultValue={sp.q} placeholder="Search" className="h-10 rounded-lg border px-3 text-sm" />
      </form>
      <div className="mt-6 overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="p-3">Customer</th>
              <th>Email</th>
              <th>Orders</th>
              <th>Total Spent</th>
              <th>Status</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => {
              const s = map.get(c._id.toString());
              return (
                <tr key={c._id.toString()} className="border-t">
                  <td className="p-3">
                    <Link className="underline" href={`/admin/customers/${c._id}`}>
                      {c.name}
                    </Link>
                  </td>
                  <td>{c.email}</td>
                  <td>{s?.count ?? 0}</td>
                  <td>${(s?.total ?? 0).toFixed(2)}</td>
                  <td>{c.isActive ? "Active" : "Inactive"}</td>
                  <td>{format(new Date(c.createdAt), "MMM d, yyyy")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
