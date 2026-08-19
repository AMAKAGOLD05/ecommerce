import { NextResponse } from "next/server";
import { getProducts } from "@/lib/queries";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const data = await getProducts({
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    brand: searchParams.get("brand") ?? undefined,
    minPrice: searchParams.get("minPrice")
      ? Number(searchParams.get("minPrice"))
      : undefined,
    maxPrice: searchParams.get("maxPrice")
      ? Number(searchParams.get("maxPrice"))
      : undefined,
    rating: searchParams.get("rating")
      ? Number(searchParams.get("rating"))
      : undefined,
    availability: (searchParams.get("availability") as "in-stock" | "out-of-stock") || undefined,
    sort: searchParams.get("sort") ?? undefined,
    page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
  });
  return NextResponse.json(data);
}
