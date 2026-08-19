"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Coupon } from "@/models/Coupon";
import { checkoutSchema } from "@/lib/validations";
import { calcOrderTotals, generateOrderNumber, sanitizeString } from "@/lib/utils";
import { validateCoupon } from "@/lib/queries";
import type { CartItem } from "@/types";

export async function applyCouponAction(code: string, subtotal: number) {
  return validateCoupon(code, subtotal);
}

export async function placeOrderAction(input: {
  checkout: unknown;
  items: CartItem[];
}) {
  const user = await requireUser();
  const parsed = checkoutSchema.safeParse(input.checkout);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid checkout data" };
  }
  if (!input.items.length) return { error: "Your cart is empty." };

  await connectDB();

  const productIds = input.items.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: productIds }, status: "active" });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  let subtotal = 0;
  const orderItems = [];

  for (const item of input.items) {
    const product = productMap.get(item.productId);
    if (!product) return { error: `Product unavailable: ${item.name}` };
    if (product.stock < item.quantity) {
      return { error: `Not enough stock for ${product.name}` };
    }
    subtotal += product.price * item.quantity;
    orderItems.push({
      product: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images[0],
      price: product.price,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
    });
  }

  const shipping = parsed.data.delivery === "express" ? 18 : 6.99;
  let discount = 0;
  if (parsed.data.couponCode) {
    const couponResult = await validateCoupon(parsed.data.couponCode, subtotal);
    if (!couponResult.ok) return { error: couponResult.message };
    discount = couponResult.discount;
    await Coupon.updateOne(
      { _id: couponResult.couponId },
      { $inc: { usedCount: 1 } }
    );
  }

  const { tax, total } = calcOrderTotals({ subtotal, shipping, discount });

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: user.id,
    items: orderItems,
    subtotal,
    shipping,
    tax,
    discount,
    total,
    couponCode: parsed.data.couponCode?.toUpperCase(),
    shippingAddress: {
      firstName: sanitizeString(parsed.data.firstName),
      lastName: sanitizeString(parsed.data.lastName),
      address: sanitizeString(parsed.data.address),
      city: sanitizeString(parsed.data.city),
      state: sanitizeString(parsed.data.state),
      country: sanitizeString(parsed.data.country),
      postalCode: sanitizeString(parsed.data.postalCode),
      phone: sanitizeString(parsed.data.phone),
      email: parsed.data.email,
    },
    deliveryMethod: parsed.data.delivery,
    paymentMethod: "mock",
    paymentStatus: "paid",
    orderStatus: "confirmed",
  });

  for (const item of input.items) {
    await Product.updateOne(
      { _id: item.productId },
      { $inc: { stock: -item.quantity } }
    );
  }

  revalidatePath("/account/orders");
  revalidatePath("/admin/orders");
  return { orderNumber: order.orderNumber };
}
