import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getAdminStats, getRevenueSeries, getTopProducts } from "@/lib/queries";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const days = Number(searchParams.get("days") ?? 30);
  const [stats, series, top] = await Promise.all([
    getAdminStats(),
    getRevenueSeries(days),
    getTopProducts(),
  ]);
  return NextResponse.json({ stats, series, top });
}
