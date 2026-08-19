"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { Product } from "@/models/Product";
import { Category } from "@/models/Category";
import { Order } from "@/models/Order";
import { User } from "@/models/User";
import { Review } from "@/models/Review";
import { Coupon } from "@/models/Coupon";
import {
  productSchema,
  categorySchema,
  couponSchema,
} from "@/lib/validations";
import { slugify, sanitizeString } from "@/lib/utils";
import { refreshProductRating } from "@/actions/reviews";
import type { OrderStatus, PaymentStatus } from "@/types";

async function syncCategoryCounts() {
  const counts = await Product.aggregate([
    { $match: { status: { $ne: "archived" } } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  const map = new Map(counts.map((c) => [c._id.toString(), c.count]));
  const categories = await Category.find();
  await Promise.all(
    categories.map((cat) => {
      cat.productCount = map.get(cat._id.toString()) ?? 0;
      return cat.save();
    })
  );
}

export async function saveProductAction(formData: FormData, id?: string) {
  await requireAdmin();
  const sizes = String(formData.get("sizes") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const colors = String(formData.get("colors") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const images = String(formData.get("images") || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    shortDescription: formData.get("shortDescription"),
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice") || undefined,
    category: formData.get("category"),
    brand: formData.get("brand"),
    sku: formData.get("sku"),
    stock: formData.get("stock"),
    sizes,
    colors,
    images,
    isFeatured: formData.get("isFeatured") === "on",
    isBestSeller: formData.get("isBestSeller") === "on",
    isNew: formData.get("isNew") === "on",
    status: formData.get("status") || "active",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid product" };
  }

  await connectDB();
  const payload = {
    ...parsed.data,
    name: sanitizeString(parsed.data.name),
    slug: slugify(parsed.data.name),
    sku: parsed.data.sku.toUpperCase(),
  };

  if (id) {
    await Product.findByIdAndUpdate(id, payload);
  } else {
    await Product.create(payload);
  }
  await syncCategoryCounts();
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { success: "Product saved." };
}

export async function deleteProductAction(id: string) {
  await requireAdmin();
  await connectDB();
  await Product.findByIdAndDelete(id);
  await syncCategoryCounts();
  revalidatePath("/admin/products");
}

export async function updateProductFlagsAction(
  id: string,
  field: "isFeatured" | "isBestSeller" | "isNew" | "status" | "stock",
  value: string | number | boolean
) {
  await requireAdmin();
  await connectDB();
  await Product.findByIdAndUpdate(id, { [field]: value });
  revalidatePath("/admin/products");
  revalidatePath("/admin/inventory");
}

export async function saveCategoryAction(formData: FormData, id?: string) {
  await requireAdmin();
  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    image: formData.get("image"),
    status: formData.get("status") || "active",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid category" };
  }
  await connectDB();
  const payload = {
    ...parsed.data,
    name: sanitizeString(parsed.data.name),
    slug: slugify(parsed.data.name),
  };
  if (id) {
    await Category.findByIdAndUpdate(id, payload);
  } else {
    await Category.create(payload);
  }
  revalidatePath("/admin/categories");
  return { success: "Category saved." };
}

export async function deleteCategoryAction(id: string) {
  await requireAdmin();
  await connectDB();
  const used = await Product.countDocuments({ category: id });
  if (used > 0) return { error: "Cannot delete a category that has products." };
  await Category.findByIdAndDelete(id);
  revalidatePath("/admin/categories");
  return { success: "Category deleted." };
}

export async function updateOrderStatusAction(
  id: string,
  orderStatus?: OrderStatus,
  paymentStatus?: PaymentStatus
) {
  await requireAdmin();
  await connectDB();
  const update: Record<string, string> = {};
  if (orderStatus) update.orderStatus = orderStatus;
  if (paymentStatus) update.paymentStatus = paymentStatus;
  await Order.findByIdAndUpdate(id, update);
  revalidatePath("/admin/orders");
}

export async function setCustomerActiveAction(id: string, isActive: boolean) {
  await requireAdmin();
  await connectDB();
  await User.findByIdAndUpdate(id, { isActive });
  revalidatePath("/admin/customers");
}

export async function moderateReviewAction(
  id: string,
  status: "approved" | "rejected" | "delete"
) {
  await requireAdmin();
  await connectDB();
  const review = await Review.findById(id);
  if (!review) return;
  const productId = review.product.toString();
  if (status === "delete") {
    await review.deleteOne();
  } else {
    review.status = status;
    await review.save();
  }
  await refreshProductRating(productId);
  revalidatePath("/admin/reviews");
}

export async function saveCouponAction(formData: FormData, id?: string) {
  await requireAdmin();
  const parsed = couponSchema.safeParse({
    code: formData.get("code"),
    description: formData.get("description"),
    discountType: formData.get("discountType"),
    discountValue: formData.get("discountValue"),
    minimumPurchase: formData.get("minimumPurchase") || 0,
    maximumDiscount: formData.get("maximumDiscount") || undefined,
    expiresAt: formData.get("expiresAt"),
    usageLimit: formData.get("usageLimit"),
    isActive: formData.get("isActive") === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid coupon" };
  }
  await connectDB();
  const payload = { ...parsed.data, code: parsed.data.code.toUpperCase() };
  if (id) await Coupon.findByIdAndUpdate(id, payload);
  else await Coupon.create(payload);
  revalidatePath("/admin/coupons");
  return { success: "Coupon saved." };
}

export async function deleteCouponAction(id: string) {
  await requireAdmin();
  await connectDB();
  await Coupon.findByIdAndDelete(id);
  revalidatePath("/admin/coupons");
}
