"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function ShopSort() {
  const router = useRouter();
  const params = useSearchParams();
  return (
    <select
      className="h-9 rounded-full border bg-card px-3 text-sm"
      value={params.get("sort") ?? "featured"}
      aria-label="Sort products"
      onChange={(e) => {
        const next = new URLSearchParams(params.toString());
        next.set("sort", e.target.value);
        next.set("page", "1");
        router.push(`/shop?${next.toString()}`);
      }}
    >
      <option value="featured">Featured</option>
      <option value="newest">Newest</option>
      <option value="price-low">Price: Low to High</option>
      <option value="price-high">Price: High to Low</option>
      <option value="rating">Best Rated</option>
      <option value="best-selling">Best Selling</option>
    </select>
  );
}
