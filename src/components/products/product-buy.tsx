"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { useCart } from "@/hooks/use-cart";
import { discountPercent, formatCurrency, stockLabel } from "@/lib/utils";
import { toggleWishlist } from "@/actions/wishlist";

type Product = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number | null;
  images: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  sku: string;
  sizes: string[];
  colors: string[];
  shortDescription: string;
};

export function ProductGalleryBuy({ product }: { product: Product }) {
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState(product.sizes[0]);
  const [color, setColor] = useState(product.colors[0]);
  const addItem = useCart((s) => s.addItem);
  const router = useRouter();
  const discount = discountPercent(product.price, product.compareAtPrice);

  function add() {
    addItem({
      productId: product._id,
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      price: product.price,
      quantity: qty,
      stock: product.stock,
      size,
      color,
    });
    toast.success("Added to cart");
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div>
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-muted">
          <Image src={product.images[active]} alt={product.name} fill className="object-cover" priority />
        </div>
        <div className="mt-3 flex gap-2">
          {product.images.map((img, i) => (
            <button
              key={img + i}
              type="button"
              onClick={() => setActive(i)}
              className={`relative h-16 w-16 overflow-hidden rounded-xl border ${i === active ? "ring-2 ring-ring" : ""}`}
            >
              <Image src={img} alt={`${product.name} view ${i + 1}`} fill className="object-cover" />
            </button>
          ))}
        </div>
      </div>
      <div>
        <h1 className="text-3xl font-semibold">{product.name}</h1>
        <div className="mt-2 flex items-center gap-2 text-sm">
          <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
          {product.rating.toFixed(1)} · {product.reviewCount} reviews
        </div>
        <div className="mt-4 flex items-center gap-3">
          <span className="text-2xl font-semibold">{formatCurrency(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-muted-foreground line-through">
              {formatCurrency(product.compareAtPrice)}
            </span>
          )}
          {discount > 0 && <Badge variant="accent">-{discount}%</Badge>}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{product.shortDescription}</p>
        <p className="mt-3 text-sm">
          SKU: {product.sku} · {stockLabel(product.stock)}
        </p>
        {product.sizes.length > 0 && (
          <fieldset className="mt-5">
            <legend className="text-sm font-medium">Size</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`rounded-full border px-3 py-1 text-sm ${size === s ? "bg-primary text-primary-foreground" : ""}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        {product.colors.length > 0 && (
          <fieldset className="mt-4">
            <legend className="text-sm font-medium">Color</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`rounded-full border px-3 py-1 text-sm ${color === c ? "bg-primary text-primary-foreground" : ""}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        <div className="mt-5 flex items-center gap-3">
          <label htmlFor="qty" className="text-sm">
            Qty
          </label>
          <input
            id="qty"
            type="number"
            min={1}
            max={product.stock}
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
            className="h-10 w-20 rounded-lg border px-2"
          />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={add} disabled={product.stock <= 0}>
            Add to Cart
          </Button>
          <Button
            variant="accent"
            disabled={product.stock <= 0}
            onClick={() => {
              add();
              router.push("/checkout");
            }}
          >
            Buy Now
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              const res = await toggleWishlist(product._id);
              if (res.error) toast.error(res.error);
              else toast.success("Wishlist updated");
            }}
          >
            <Heart className="h-4 w-4" /> Wishlist
          </Button>
        </div>
      </div>
    </div>
  );
}
