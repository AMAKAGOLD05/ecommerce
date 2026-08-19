"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { useCart } from "@/hooks/use-cart";
import { discountPercent, formatCurrency } from "@/lib/utils";
import { toggleWishlist } from "@/actions/wishlist";

export type ProductCardData = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number | null;
  images: string[];
  rating: number;
  reviewCount: number;
  stock: number;
};

export function ProductCard({
  product,
  layout = "grid",
}: {
  product: ProductCardData;
  layout?: "grid" | "list";
}) {
  const addItem = useCart((s) => s.addItem);
  const discount = discountPercent(product.price, product.compareAtPrice);

  function add() {
    addItem({
      productId: product._id,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      price: product.price,
      quantity: 1,
      stock: product.stock,
    });
    toast.success("Added to cart");
  }

  async function wish() {
    const res = await toggleWishlist(product._id);
    if ("error" in res && res.error) toast.error(res.error);
    else toast.success(res.added ? "Saved to wishlist" : "Removed from wishlist");
  }

  return (
    <article
      className={
        layout === "list"
          ? "flex gap-4 rounded-2xl border bg-card p-3"
          : "group overflow-hidden rounded-2xl border bg-card"
      }
    >
      <Link
        href={`/products/${product.slug}`}
        className={layout === "list" ? "relative h-32 w-32 shrink-0 overflow-hidden rounded-xl" : "relative block aspect-[4/5] overflow-hidden"}
      >
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          className="object-cover transition duration-300 group-hover:scale-105"
          sizes="(max-width: 768px) 50vw, 25vw"
        />
        {discount > 0 && (
          <Badge variant="accent" className="absolute left-3 top-3">
            -{discount}%
          </Badge>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <Link href={`/products/${product.slug}`} className="font-medium leading-snug">
          {product.name}
        </Link>
        <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
          {product.rating.toFixed(1)} ({product.reviewCount})
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span className="font-semibold">{formatCurrency(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-sm text-muted-foreground line-through">
              {formatCurrency(product.compareAtPrice)}
            </span>
          )}
        </div>
        <div className="mt-auto flex gap-2 pt-3">
          <Button size="sm" onClick={add} disabled={product.stock <= 0} className="flex-1">
            <ShoppingBag className="h-4 w-4" /> Add
          </Button>
          <Button size="icon" variant="outline" onClick={wish} aria-label="Wishlist">
            <Heart className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}
