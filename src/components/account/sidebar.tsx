import Link from "next/link";
import { logoutAction } from "@/actions/auth";

const links = [
  { href: "/account", label: "Dashboard" },
  { href: "/account/orders", label: "My Orders" },
  { href: "/account/wishlist", label: "Wishlist" },
  { href: "/account/addresses", label: "Addresses" },
  { href: "/account/settings", label: "Profile" },
  { href: "/account/notifications", label: "Notifications" },
];

export function AccountSidebar() {
  return (
    <aside className="rounded-2xl border bg-card p-4">
      <nav className="flex flex-col gap-1">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-sm hover:bg-muted">
            {l.label}
          </Link>
        ))}
        <form action={logoutAction}>
          <button className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-muted">Logout</button>
        </form>
      </nav>
    </aside>
  );
}
