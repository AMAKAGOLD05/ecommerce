import Link from "next/link";
import { getBrands, getCategories, getProducts } from "@/lib/queries";
import { ProductCard } from "@/components/products/product-card";
import { ShopFilters } from "@/components/products/shop-filters";
import { ShopSort } from "@/components/products/shop-sort";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const get = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const page = Number(get("page") ?? 1);
  const view = get("view") === "list" ? "list" : "grid";
  const sort = get("sort") ?? "featured";

  const [categories, brands, result] = await Promise.all([
    getCategories(),
    getBrands(),
    getProducts({
      q: get("q"),
      category: get("category"),
      brand: get("brand"),
      minPrice: get("minPrice") ? Number(get("minPrice")) : undefined,
      maxPrice: get("maxPrice") ? Number(get("maxPrice")) : undefined,
      rating: get("rating") ? Number(get("rating")) : undefined,
      availability: get("availability") as "in-stock" | "out-of-stock" | undefined,
      sort,
      page,
    }),
  ]);

  function href(extra: Record<string, string>) {
    const params = new URLSearchParams();
    Object.entries({ ...Object.fromEntries(Object.entries(sp).filter(([, v]) => typeof v === "string") as [string, string][]), ...extra }).forEach(
      ([k, v]) => params.set(k, v)
    );
    return `/shop?${params.toString()}`;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-3xl font-semibold">Shop</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <ShopFilters
          categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
          brands={brands}
        />
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">{result.total} products</p>
            <div className="flex gap-2">
              <Link href={href({ view: "grid" })} className="rounded-full border px-3 py-1 text-sm">
                Grid
              </Link>
              <Link href={href({ view: "list" })} className="rounded-full border px-3 py-1 text-sm">
                List
              </Link>
              <ShopSort />
            </div>
          </div>
          {result.items.length === 0 ? (
            <p className="rounded-2xl border bg-card p-10 text-center text-muted-foreground">
              No products match these filters.
            </p>
          ) : (
            <div className={view === "list" ? "space-y-3" : "grid grid-cols-2 gap-4 md:grid-cols-3"}>
              {result.items.map((p) => (
                <ProductCard
                  key={p._id.toString()}
                  layout={view}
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
          <div className="mt-8 flex justify-center gap-2">
            {Array.from({ length: result.pages }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={href({ page: String(n) })}
                className={`rounded-full px-3 py-1 text-sm ${n === result.page ? "bg-primary text-primary-foreground" : "border"}`}
              >
                {n}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
