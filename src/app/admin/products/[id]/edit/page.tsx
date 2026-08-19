import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { ProductForm } from "@/components/admin/product-form";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectDB();
  const [product, categories] = await Promise.all([Product.findById(id).lean(), Category.find().lean()]);
  if (!product) notFound();
  return (
    <div>
      <h1 className="mb-6 text-3xl font-semibold">Edit product</h1>
      <ProductForm
        categories={categories.map((c) => ({ _id: c._id.toString(), name: c.name }))}
        product={{
          _id: product._id.toString(),
          name: product.name,
          description: product.description,
          shortDescription: product.shortDescription,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          category: product.category.toString(),
          brand: product.brand,
          sku: product.sku,
          stock: product.stock,
          sizes: product.sizes,
          colors: product.colors,
          images: product.images,
          isFeatured: product.isFeatured,
          isBestSeller: product.isBestSeller,
          isNew: product.isNew,
          status: product.status,
        }}
      />
    </div>
  );
}
