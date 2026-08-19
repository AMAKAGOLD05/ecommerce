import { auth } from "@/lib/auth";
import { getUserById, getUserOrders, getProducts, getWishlistProducts } from "@/lib/queries";
import { formatCurrency } from "@/lib/utils";
import { ProductCard } from "@/components/products/product-card";
import Link from "next/link";
import { Card } from "@/components/ui/card";

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) return null;
  const [user, orders, wishlist, recs] = await Promise.all([
    getUserById(session.user.id),
    getUserOrders(session.user.id),
    getWishlistProducts(session.user.id),
    getProducts({ featured: true, limit: 4 }),
  ]);
  const pending = orders.filter((o) => ["pending", "confirmed", "processing"].includes(o.orderStatus)).length;
  const completed = orders.filter((o) => o.orderStatus === "delivered").length;

  return (
    <div>
      <h1 className="text-3xl font-semibold">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><p className="text-sm text-muted-foreground">Total Orders</p><p className="mt-2 text-2xl font-semibold">{orders.length}</p></Card>
        <Card><p className="text-sm text-muted-foreground">Pending Orders</p><p className="mt-2 text-2xl font-semibold">{pending}</p></Card>
        <Card><p className="text-sm text-muted-foreground">Completed Orders</p><p className="mt-2 text-2xl font-semibold">{completed}</p></Card>
        <Card><p className="text-sm text-muted-foreground">Wishlist Items</p><p className="mt-2 text-2xl font-semibold">{Array.isArray(wishlist) ? wishlist.length : 0}</p></Card>
      </div>
      <section className="mt-10">
        <h2 className="text-xl font-semibold">Recent orders</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted"><tr><th className="p-3">Order</th><th>Total</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {orders.slice(0, 5).map((o) => (
                <tr key={o._id.toString()} className="border-t">
                  <td className="p-3">{o.orderNumber}</td>
                  <td>{formatCurrency(o.total)}</td>
                  <td className="capitalize">{o.orderStatus}</td>
                  <td className="p-3"><Link className="underline" href={`/account/orders/${o.orderNumber}`}>View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="mt-10">
        <h2 className="text-xl font-semibold">Account information</h2>
        <p className="mt-2 text-sm text-muted-foreground">{user?.name} · {user?.email}</p>
      </section>
      <section className="mt-10">
        <h2 className="text-xl font-semibold">Recommended</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          {recs.items.map((p) => (
            <ProductCard
              key={p._id.toString()}
              product={{
                _id: p._id.toString(),
                name: p.name,
                slug: p.slug,
                price: p.price,
                compareAtPrice: p.compareAtPrice,
                images: p.images,
                rating: p.rating,
                reviewCount: p.reviewCount,
                stock: p.stock,
              }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
