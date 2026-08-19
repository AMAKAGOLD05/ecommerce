import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProductPage() {
  await connectDB();
  const categories = await Category.find().lean();
  return (
    <div>
      <h1 className="mb-6 text-3xl font-semibold">New product</h1>
      <ProductForm
        categories={categories.map((c) => ({ _id: c._id.toString(), name: c.name }))}
      />
    </div>
  );
}
