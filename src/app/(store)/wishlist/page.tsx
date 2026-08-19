import { auth } from "@/lib/auth";
import { getWishlistProducts } from "@/lib/queries";
import { ProductCard } from "@/components/products/product-card";
import Link from "next/link";

export default async function WishlistPage() {
  const session = await auth();
  if (!session?.user) {
    return (
      <div className="px-4 py-20 text-center">
        <p>Sign in to view your wishlist.</p>
        <Link href="/auth/login" className="mt-4 inline-block underline">Login</Link>
      </div>
    );
  }
  const products = (await getWishlistProducts(session.user.id)) as unknown as Array<{
    _id: { toString(): string };
    name: string;
    slug: string;
    price: number;
    compareAtPrice?: number | null;
    images: string[];
    rating: number;
    reviewCount: number;
    stock: number;
  }>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-semibold">Wishlist</h1>
      {products.length === 0 ? (
        <p className="mt-8 text-muted-foreground">Your wishlist is empty.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {products.map((p) => (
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
      )}
    </div>
  );
}
