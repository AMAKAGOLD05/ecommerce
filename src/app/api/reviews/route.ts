import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Review } from "@/models/Review";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");
  if (!productId) {
    return NextResponse.json({ error: "productId required" }, { status: 400 });
  }
  await connectDB();
  const reviews = await Review.find({ product: productId, status: "approved" })
    .populate("user", "name")
    .lean();
  return NextResponse.json(reviews);
}
