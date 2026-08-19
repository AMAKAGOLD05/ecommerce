import { notFound } from "next/navigation";
import { getCategoryBySlug, getProducts } from "@/lib/queries";
import { ProductCard } from "@/components/products/product-card";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const { items } = await getProducts({ category: slug, limit: 24 });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-semibold">{category.name}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{category.description}</p>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map((p) => (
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
    </div>
  );
}
