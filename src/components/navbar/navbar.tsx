"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCart, cartCount } from "@/hooks/use-cart";
import { logoutAction } from "@/actions/auth";

const links = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/shop?sort=newest", label: "New Arrivals" },
  { href: "/shop?sort=best-selling", label: "Best Sellers" },
];

export function Navbar({
  categories,
  userName,
}: {
  categories: { name: string; slug: string }[];
  userName?: string | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const items = useCart((s) => s.items);
  const count = cartCount(items);
  const [q, setQ] = useState("");

  function search(e: React.FormEvent) {
    e.preventDefault();
    router.push(`/shop?q=${encodeURIComponent(q)}`);
  }

  const nav = (
    <>
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`text-sm ${pathname === l.href ? "font-semibold" : "text-muted-foreground hover:text-foreground"}`}
        >
          {l.label}
        </Link>
      ))}
      <details className="relative">
        <summary className="cursor-pointer list-none text-sm text-muted-foreground hover:text-foreground">
          Categories
        </summary>
        <div className="absolute left-0 z-40 mt-2 w-52 rounded-xl border bg-card p-2 shadow-lg">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/categories/${c.slug}`}
              className="block rounded-lg px-3 py-2 text-sm hover:bg-muted"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </details>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <Link href="/" className="text-lg font-semibold">
              ShopHub
            </Link>
            <nav className="mt-6 flex flex-col gap-4">{nav}</nav>
          </SheetContent>
        </Sheet>

        <Link href="/" className="text-lg font-semibold tracking-tight">
          ShopHub
        </Link>
        <nav className="hidden items-center gap-6 md:flex">{nav}</nav>

        <form onSubmit={search} className="ml-auto hidden max-w-sm flex-1 md:block">
          <label className="sr-only" htmlFor="nav-search">
            Search products
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              id="nav-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products, brands, SKU..."
              className="pl-9"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link href="/wishlist" aria-label="Wishlist">
            <Button variant="ghost" size="icon">
              <Heart className="h-5 w-5" />
            </Button>
          </Link>
          <Link href="/cart" aria-label="Cart" className="relative">
            <Button variant="ghost" size="icon">
              <ShoppingBag className="h-5 w-5" />
            </Button>
            {count > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] text-white">
                {count}
              </span>
            )}
          </Link>
          {userName ? (
            <div className="flex items-center gap-1">
              <Link href="/account" aria-label="Account">
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
              <form action={logoutAction} className="hidden sm:block">
                <Button variant="ghost" size="sm" type="submit">
                  Logout
                </Button>
              </form>
            </div>
          ) : (
            <Link href="/auth/login">
              <Button size="sm">Sign in</Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
