import { Navbar } from "@/components/navbar/navbar";
import { Footer } from "@/components/footer/footer";
import { getCategories } from "@/lib/queries";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [categories, session] = await Promise.all([getCategories().catch(() => []), auth()]);
  return (
    <>
      <Navbar
        categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
        userName={session?.user?.name}
      />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
