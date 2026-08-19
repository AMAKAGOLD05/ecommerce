import { NextResponse } from "next/server";
import { validateCoupon } from "@/lib/queries";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const subtotal = Number(searchParams.get("subtotal") ?? 0);
  if (!code) {
    return NextResponse.json({ error: "code required" }, { status: 400 });
  }
  const result = await validateCoupon(code, subtotal);
  return NextResponse.json(result);
}
