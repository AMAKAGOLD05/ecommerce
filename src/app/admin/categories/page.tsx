import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { saveCategoryAction, deleteCategoryAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { format } from "date-fns";

export default async function AdminCategories() {
  await connectDB();
  const categories = await Category.find().sort({ name: 1 }).lean();

  return (
    <div>
      <h1 className="text-3xl font-semibold">Categories</h1>
      <form
        action={async (formData) => {
          "use server";
          await saveCategoryAction(formData);
        }} className="mt-6 grid max-w-xl gap-3 rounded-2xl border bg-white p-5">
        <Input name="name" placeholder="Name" required />
        <Input name="description" placeholder="Description" required />
        <Input name="image" placeholder="Image URL" required />
        <select name="status" className="h-10 rounded-lg border px-2 text-sm">
          <option value="active">active</option>
          <option value="inactive">inactive</option>
        </select>
        <Button>Add category</Button>
      </form>
      <div className="mt-8 overflow-x-auto rounded-2xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="p-3">Category</th>
              <th>Products</th>
              <th>Status</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c._id.toString()} className="border-t">
                <td className="p-3">{c.name}</td>
                <td>{c.productCount}</td>
                <td>{c.status}</td>
                <td>{format(new Date(c.createdAt), "MMM d, yyyy")}</td>
                <td className="p-3">
                  <ConfirmDialog
                    title="Delete category?"
                    description="Only empty categories can be deleted."
                    onConfirm={() => deleteCategoryAction(c._id.toString())}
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
