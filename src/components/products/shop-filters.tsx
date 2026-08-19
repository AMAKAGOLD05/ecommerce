"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDebounce } from "@/hooks/use-debounce";

export function ShopFilters({
  categories,
  brands,
}: {
  categories: { name: string; slug: string }[];
  brands: string[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const debounced = useDebounce(q);

  useEffect(() => {
    const next = new URLSearchParams(params.toString());
    if (debounced) next.set("q", debounced);
    else next.delete("q");
    next.set("page", "1");
    router.replace(`/shop?${next.toString()}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  function set(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.set("page", "1");
    router.push(`/shop?${next.toString()}`);
  }

  return (
    <aside className="space-y-5 rounded-2xl border bg-card p-4">
      <div>
        <Label htmlFor="shop-q">Search</Label>
        <Input id="shop-q" className="mt-2" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div>
        <Label htmlFor="category">Category</Label>
        <select
          id="category"
          className="mt-2 h-10 w-full rounded-lg border bg-card px-2 text-sm"
          value={params.get("category") ?? ""}
          onChange={(e) => set("category", e.target.value)}
        >
          <option value="">All</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="brand">Brand</Label>
        <select
          id="brand"
          className="mt-2 h-10 w-full rounded-lg border bg-card px-2 text-sm"
          value={params.get("brand") ?? ""}
          onChange={(e) => set("brand", e.target.value)}
        >
          <option value="">All</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label htmlFor="min">Min</Label>
          <Input
            id="min"
            type="number"
            className="mt-2"
            defaultValue={params.get("minPrice") ?? ""}
            onBlur={(e) => set("minPrice", e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="max">Max</Label>
          <Input
            id="max"
            type="number"
            className="mt-2"
            defaultValue={params.get("maxPrice") ?? ""}
            onBlur={(e) => set("maxPrice", e.target.value)}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="rating">Rating</Label>
        <select
          id="rating"
          className="mt-2 h-10 w-full rounded-lg border bg-card px-2 text-sm"
          value={params.get("rating") ?? ""}
          onChange={(e) => set("rating", e.target.value)}
        >
          <option value="">Any</option>
          <option value="4">4+</option>
          <option value="3">3+</option>
        </select>
      </div>
      <div>
        <Label htmlFor="availability">Availability</Label>
        <select
          id="availability"
          className="mt-2 h-10 w-full rounded-lg border bg-card px-2 text-sm"
          value={params.get("availability") ?? ""}
          onChange={(e) => set("availability", e.target.value)}
        >
          <option value="">All</option>
          <option value="in-stock">In stock</option>
          <option value="out-of-stock">Out of stock</option>
        </select>
      </div>
    </aside>
  );
}
