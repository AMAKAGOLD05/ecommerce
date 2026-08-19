import { Navbar } from "@/components/navbar/navbar";
import { Footer } from "@/components/footer/footer";
import { AccountSidebar } from "@/components/account/sidebar";
import { getCategories } from "@/lib/queries";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const [categories, session] = await Promise.all([getCategories().catch(() => []), auth()]);
  return (
    <>
      <Navbar
        categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
        userName={session?.user?.name}
      />
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-4 py-10 lg:grid-cols-[220px_1fr]">
        <AccountSidebar />
        <div>{children}</div>
      </div>
      <Footer />
    </>
  );
}
