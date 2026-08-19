import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getApprovedReviews, getProductBySlug, getProducts } from "@/lib/queries";
import { ProductGalleryBuy } from "@/components/products/product-buy";
import { ReviewForm } from "@/components/products/review-form";
import { ProductCard } from "@/components/products/product-card";
import { auth } from "@/lib/auth";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product" };
  const url = `${process.env.NEXT_PUBLIC_APP_URL}/products/${product.slug}`;
  return {
    title: product.name,
    description: product.shortDescription,
    alternates: { canonical: url },
    openGraph: {
      title: product.name,
      description: product.shortDescription,
      url,
      images: product.images[0] ? [product.images[0]] : [],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [reviews, related, session] = await Promise.all([
    getApprovedReviews(product._id.toString()),
    getProducts({ limit: 4 }),
    auth(),
  ]);
  const category = product.category as { name?: string; slug?: string };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <ProductGalleryBuy
        product={{
          _id: product._id.toString(),
          name: product.name,
          slug: product.slug,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          images: product.images,
          rating: product.rating,
          reviewCount: product.reviewCount,
          stock: product.stock,
          sku: product.sku,
          sizes: product.sizes,
          colors: product.colors,
          shortDescription: product.shortDescription,
        }}
      />

      <section className="mt-12 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 className="text-xl font-semibold">Description</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{product.description}</p>
          <h3 className="mt-8 text-xl font-semibold">Specifications</h3>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
            <li>Brand: {product.brand}</li>
            <li>Category: {category?.name}</li>
            <li>SKU: {product.sku}</li>
          </ul>
        </div>
        <div>
          <h2 className="text-xl font-semibold">Shipping & Returns</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Standard delivery 4–7 business days. Express 1–3 days. Free returns within 30 days on unused items.
          </p>
          <h3 className="mt-8 text-xl font-semibold">Reviews</h3>
          <div className="mt-3 space-y-3">
            {reviews.length === 0 && <p className="text-sm text-muted-foreground">No reviews yet.</p>}
            {reviews.map((r) => {
              const user = r.user as { name?: string };
              return (
                <article key={r._id.toString()} className="rounded-xl border p-3">
                  <p className="text-sm font-medium">
                    {user?.name} · {r.rating}/5
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{r.comment}</p>
                </article>
              );
            })}
          </div>
          {session ? <ReviewForm productId={product._id.toString()} /> : (
            <p className="mt-4 text-sm text-muted-foreground">Sign in to write a review.</p>
          )}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-xl font-semibold">You may also like</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {related.items
            .filter((p) => p.slug !== product.slug)
            .slice(0, 4)
            .map((p) => (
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
