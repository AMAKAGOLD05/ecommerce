"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/inventory", label: "Inventory" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/coupons", label: "Coupons" },
  { href: "/admin/analytics", label: "Analytics" },
  { href: "/admin/settings", label: "Settings" },
];

function Nav({ collapsed }: { collapsed?: boolean }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={cn(
            "rounded-lg px-3 py-2 text-sm hover:bg-white/10",
            pathname === l.href && "bg-white/15 font-medium"
          )}
        >
          {collapsed ? l.label[0] : l.label}
        </Link>
      ))}
      <form action={logoutAction}>
        <button className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/10">
          Logout
        </button>
      </form>
    </nav>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen bg-neutral-100">
      <aside
        className={cn(
          "hidden shrink-0 bg-neutral-950 text-neutral-100 md:block",
          collapsed ? "w-16" : "w-60"
        )}
      >
        <div className="flex items-center justify-between p-4">
          <Link href="/admin" className="font-semibold">
            {collapsed ? "SH" : "ShopHub Admin"}
          </Link>
          <button onClick={() => setCollapsed((v) => !v)} className="text-xs opacity-70">
            {collapsed ? ">" : "<"}
          </button>
        </div>
        <div className="px-2">
          <Nav collapsed={collapsed} />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b bg-white px-4 py-3 md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button size="icon" variant="ghost" aria-label="Open admin menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="bg-neutral-950 text-white">
              <Nav />
            </SheetContent>
          </Sheet>
          <span className="font-semibold">ShopHub Admin</span>
        </header>
        <div className="flex-1 p-4 md:p-8">{children}</div>
      </div>
    </div>
  );
}
