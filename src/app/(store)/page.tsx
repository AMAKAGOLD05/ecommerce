import Image from "next/image";
import Link from "next/link";
import { getCategories, getProducts } from "@/lib/queries";
import { ProductCard, type ProductCardData } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function mapProduct(p: {
  _id: { toString(): string };
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number | null;
  images: string[];
  rating: number;
  reviewCount: number;
  stock: number;
}): ProductCardData {
  return {
    _id: p._id.toString(),
    name: p.name,
    slug: p.slug,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    images: p.images,
    rating: p.rating,
    reviewCount: p.reviewCount,
    stock: p.stock,
  };
}

const testimonials = [
  {
    name: "Maya Patel",
    quote: "The quality feels boutique, and checkout was effortless.",
  },
  {
    name: "Jordan Brooks",
    quote: "Fast shipping and packaging that actually looks premium.",
  },
  {
    name: "Elena Kim",
    quote: "I keep coming back for new arrivals. ShopHub just gets the edit.",
  },
];

export default async function HomePage() {
  const [categories, featured, newest, bestsellers] = await Promise.all([
    getCategories(),
    getProducts({ featured: true, limit: 8 }),
    getProducts({ isNew: true, sort: "newest", limit: 8 }),
    getProducts({ bestSeller: true, sort: "best-selling", limit: 8 }),
  ]);

  return (
    <div>
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 md:grid-cols-2 md:py-28">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-amber-200">ShopHub</p>
            <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-6xl">
              Everything You Love. One Place.
            </h1>
            <p className="mt-4 max-w-md text-neutral-300">
              Discover quality products, exclusive deals and new arrivals curated just for you.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="accent">
                <Link href="/shop">Shop Now</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                <Link href="/shop?sort=newest">Explore Collections</Link>
              </Button>
            </div>
          </div>
          <div className="relative hidden aspect-[4/5] overflow-hidden rounded-3xl md:block">
            <Image
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80"
              alt="Editorial fashion and lifestyle shopping"
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="text-2xl font-semibold">Categories</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.slug} href={`/categories/${c.slug}`} className="group relative overflow-hidden rounded-2xl">
              <div className="relative aspect-[4/3]">
                <Image src={c.image} alt={c.name} fill className="object-cover transition group-hover:scale-105" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <p className="absolute bottom-3 left-3 font-medium text-white">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-semibold">Featured Products</h2>
          <Link href="/shop" className="text-sm underline">View all</Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {featured.items.map((p) => (
            <ProductCard key={p._id.toString()} product={mapProduct(p)} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <h2 className="text-2xl font-semibold">New Arrivals</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {newest.items.map((p) => (
            <ProductCard key={p._id.toString()} product={mapProduct(p)} />
          ))}
        </div>
      </section>

      <section className="mx-auto my-10 max-w-7xl overflow-hidden rounded-3xl bg-amber-950 px-6 py-14 text-amber-50 md:px-16">
        <p className="text-sm tracking-[0.25em]">MEGA SALE</p>
        <h2 className="mt-2 text-4xl font-semibold">Up to 40% Off</h2>
        <p className="mt-2 text-amber-100/80">Selected Products</p>
        <Button asChild className="mt-6" variant="secondary">
          <Link href="/shop">Shop Deals</Link>
        </Button>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <h2 className="text-2xl font-semibold">Best Sellers</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {bestsellers.items.map((p) => (
            <ProductCard key={p._id.toString()} product={mapProduct(p)} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-2xl font-semibold">What customers say</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {testimonials.map((t) => (
            <blockquote key={t.name} className="rounded-2xl border bg-card p-6">
              <p className="text-sm leading-relaxed">“{t.quote}”</p>
              <footer className="mt-4 text-sm font-medium">{t.name}</footer>
            </blockquote>
          ))}
        </div>
      </section>

      <section className="border-t bg-card">
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <h2 className="text-2xl font-semibold">Get 10% Off Your First Order</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Join the ShopHub list for new arrivals and exclusive offers.
          </p>
          <form className="mt-6 flex gap-2">
            <label className="sr-only" htmlFor="newsletter">
              Email
            </label>
            <Input id="newsletter" type="email" required placeholder="you@email.com" />
            <Button type="submit">Subscribe</Button>
          </form>
        </div>
      </section>
    </div>
  );
}
