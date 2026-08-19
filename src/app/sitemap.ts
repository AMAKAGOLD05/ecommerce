export const dynamic = "force-dynamic";

import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  let productUrls: MetadataRoute.Sitemap = [];
  try {
    const { items } = await getProducts({ limit: 48, page: 1 });
    productUrls = items.map((p) => ({
      url: `${base}/products/${p.slug}`,
      lastModified: p.updatedAt,
    }));
  } catch {
    productUrls = [];
  }

  return [
    { url: base, lastModified: new Date() },
    { url: `${base}/shop`, lastModified: new Date() },
    ...productUrls,
  ];
}
