import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getUserOrders } from "@/lib/queries";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await getUserOrders(session.user.id);
  return NextResponse.json(orders);
}
