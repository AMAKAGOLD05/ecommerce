import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { deleteProductAction, updateProductFlagsAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatCurrency } from "@/lib/utils";

export default async function AdminProducts({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const sp = await searchParams;
  await connectDB();
  const query: Record<string, unknown> = {};
  if (sp.q) query.$or = [{ name: new RegExp(sp.q, "i") }, { sku: new RegExp(sp.q, "i") }];
  if (sp.status) query.status = sp.status;
  const products = await Product.find(query).populate("category", "name").sort({ createdAt: -1 }).lean();

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Products</h1>
        <Button asChild>
          <Link href="/admin/products/new">Add product</Link>
        </Button>
      </div>
      <form className="mt-4 flex gap-2">
        <input name="q" defaultValue={sp.q} placeholder="Search" className="h-10 rounded-lg border px-3 text-sm" />
        <select name="status" defaultValue={sp.status} className="h-10 rounded-lg border px-2 text-sm">
          <option value="">All statuses</option>
          <option value="active">active</option>
          <option value="draft">draft</option>
          <option value="archived">archived</option>
        </select>
        <Button type="submit" variant="outline">Filter</Button>
      </form>
      <div className="mt-6 overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="p-3">Product</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Flags</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id.toString()} className="border-t">
                <td className="p-3">{p.name}</td>
                <td>{p.sku}</td>
                <td>{formatCurrency(p.price)}</td>
                <td>{p.stock}</td>
                <td>{p.status}</td>
                <td className="space-x-1 text-xs">
                  {p.isFeatured && "Featured "}
                  {p.isBestSeller && "Best "}
                  {p.isNew && "New"}
                </td>
                <td className="space-x-2 p-3">
                  <Link className="underline" href={`/admin/products/${p._id}/edit`}>
                    Edit
                  </Link>
                  <form
                    action={async () => {
                      "use server";
                      await updateProductFlagsAction(p._id.toString(), "isFeatured", !p.isFeatured);
                    }}
                    className="inline"
                  >
                    <button className="underline">Feature</button>
                  </form>
                  <ConfirmDialog
                    title="Delete product?"
                    description="This cannot be undone."
                    confirmLabel="Delete"
                    onConfirm={() => deleteProductAction(p._id.toString())}
                    trigger={<button className="text-red-700 underline">Delete</button>}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
