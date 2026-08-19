import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { updateProductFlagsAction } from "@/actions/admin";
import { stockLabel } from "@/lib/utils";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function InventoryPage() {
  await connectDB();
  const products = await Product.find().sort({ stock: 1 }).lean();
  const low = products.filter((p) => p.stock > 0 && p.stock <= 8).length;
  const out = products.filter((p) => p.stock <= 0).length;

  return (
    <div>
      <h1 className="text-3xl font-semibold">Inventory</h1>
      <p className="mt-2 text-sm text-amber-800">
        Low stock alerts: {low} products · Out of stock: {out}
      </p>
      <div className="mt-6 overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="p-3">Product</th>
              <th>SKU</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Last Updated</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id.toString()} className="border-t">
                <td className="p-3">{p.name}</td>
                <td>{p.sku}</td>
                <td>{p.stock}</td>
                <td>{stockLabel(p.stock)}</td>
                <td>{format(new Date(p.updatedAt), "MMM d, yyyy")}</td>
                <td className="p-3">
                  <form
                    action={async (fd: FormData) => {
                      "use server";
                      await updateProductFlagsAction(p._id.toString(), "stock", Number(fd.get("stock")));
                    }}
                    className="flex gap-2"
                  >
                    <Input name="stock" type="number" defaultValue={p.stock} className="h-8 w-20" />
                    <Button size="sm" variant="outline">
                      Update
                    </Button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
