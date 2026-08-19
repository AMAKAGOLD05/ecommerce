import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-card">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
        <div>
          <p className="text-lg font-semibold">ShopHub</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Everything You Love. One Place.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Shop</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
            <Link href="/shop">All products</Link>
            <Link href="/shop?sort=newest">New arrivals</Link>
            <Link href="/shop?sort=best-selling">Best sellers</Link>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold">Help</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
            <Link href="/account/orders">Orders</Link>
            <Link href="/account">Account</Link>
            <Link href="/auth/login">Login</Link>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold">Demo</p>
          <p className="mt-3 text-sm text-muted-foreground">
            Development credentials are documented in the README and must be
            changed before production.
          </p>
        </div>
      </div>
    </footer>
  );
}
