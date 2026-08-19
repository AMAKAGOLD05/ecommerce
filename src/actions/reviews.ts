"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { Review } from "@/models/Review";
import { Product } from "@/models/Product";
import { reviewSchema } from "@/lib/validations";
import { sanitizeString } from "@/lib/utils";

export async function createReviewAction(formData: FormData) {
  const user = await requireUser();
  const parsed = reviewSchema.safeParse({
    productId: formData.get("productId"),
    rating: formData.get("rating"),
    comment: formData.get("comment"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid review" };
  }

  await connectDB();
  const product = await Product.findById(parsed.data.productId);
  if (!product) return { error: "Product not found" };

  await Review.create({
    product: product._id,
    user: user.id,
    rating: parsed.data.rating,
    comment: sanitizeString(parsed.data.comment),
    status: "pending",
  });

  revalidatePath(`/products/${product.slug}`);
  return { success: "Review submitted for approval." };
}

async function refreshProductRating(productId: string) {
  const approved = await Review.find({ product: productId, status: "approved" });
  const reviewCount = approved.length;
  const rating =
    reviewCount === 0
      ? 0
      : Math.round(
          (approved.reduce((sum, r) => sum + r.rating, 0) / reviewCount) * 10
        ) / 10;
  await Product.findByIdAndUpdate(productId, { rating, reviewCount });
}

export { refreshProductRating };
