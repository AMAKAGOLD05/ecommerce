"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { Wishlist } from "@/models/Wishlist";
import { Product } from "@/models/Product";

export async function toggleWishlist(productId: string) {
  const user = await requireUser();
  await connectDB();

  const product = await Product.findById(productId);
  if (!product) return { error: "Product not found" };

  const list = await Wishlist.findOneAndUpdate(
    { user: user.id },
    { $setOnInsert: { user: user.id, products: [] } },
    { upsert: true, new: true }
  );

  const exists = list.products.some((id) => id.toString() === productId);
  if (exists) {
    list.products = list.products.filter((id) => id.toString() !== productId);
  } else {
    list.products.push(product._id);
  }
  await list.save();
  revalidatePath("/wishlist");
  revalidatePath("/account/wishlist");
  return { added: !exists };
}

export async function getWishlistIds(userId: string) {
  await connectDB();
  const list = await Wishlist.findOne({ user: userId }).lean();
  return (list?.products ?? []).map((id) => id.toString());
}
