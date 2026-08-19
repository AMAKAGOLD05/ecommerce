import { Types } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { Review } from "@/models/Review";
import { User } from "@/models/User";
import { Coupon } from "@/models/Coupon";
import { Wishlist } from "@/models/Wishlist";

export async function getCategories() {
  await connectDB();
  return Category.find({ status: "active" }).sort({ name: 1 }).lean();
}

export async function getCategoryBySlug(slug: string) {
  await connectDB();
  return Category.findOne({ slug, status: "active" }).lean();
}

export type ProductFilters = {
  q?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  availability?: "in-stock" | "out-of-stock";
  sort?: string;
  page?: number;
  limit?: number;
  featured?: boolean;
  bestSeller?: boolean;
  isNew?: boolean;
};

export async function getProducts(filters: ProductFilters = {}) {
  await connectDB();
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(48, filters.limit ?? 12);
  const query: Record<string, unknown> = { status: "active" };

  if (filters.q) {
    const rx = new RegExp(filters.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    query.$or = [{ name: rx }, { sku: rx }, { brand: rx }];
  }

  if (filters.category) {
    const cat = await Category.findOne({ slug: filters.category }).lean();
    if (cat) query.category = cat._id;
  }

  if (filters.brand) query.brand = filters.brand;
  if (filters.featured) query.isFeatured = true;
  if (filters.bestSeller) query.isBestSeller = true;
  if (filters.isNew) query.isNew = true;
  if (filters.rating) query.rating = { $gte: filters.rating };

  if (filters.minPrice != null || filters.maxPrice != null) {
    query.price = {
      ...(filters.minPrice != null ? { $gte: filters.minPrice } : {}),
      ...(filters.maxPrice != null ? { $lte: filters.maxPrice } : {}),
    };
  }

  if (filters.availability === "in-stock") query.stock = { $gt: 0 };
  if (filters.availability === "out-of-stock") query.stock = { $lte: 0 };

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    featured: { isFeatured: -1, createdAt: -1 },
    newest: { createdAt: -1 },
    "price-low": { price: 1 },
    "price-high": { price: -1 },
    rating: { rating: -1 },
    "best-selling": { isBestSeller: -1, reviewCount: -1 },
  };
  const sort = sortMap[filters.sort ?? "featured"] ?? sortMap.featured;

  const [items, total] = await Promise.all([
    Product.find(query)
      .populate("category", "name slug")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(query),
  ]);

  return {
    items,
    total,
    page,
    pages: Math.ceil(total / limit) || 1,
  };
}

export async function getProductBySlug(slug: string) {
  await connectDB();
  return Product.findOne({ slug, status: "active" })
    .populate("category", "name slug")
    .lean();
}

export async function getProductById(id: string) {
  await connectDB();
  if (!Types.ObjectId.isValid(id)) return null;
  return Product.findById(id).populate("category", "name slug").lean();
}

export async function getBrands() {
  await connectDB();
  return Product.distinct("brand", { status: "active" });
}

export async function getApprovedReviews(productId: string) {
  await connectDB();
  return Review.find({ product: productId, status: "approved" })
    .populate("user", "name avatar")
    .sort({ createdAt: -1 })
    .lean();
}

export async function getUserOrders(userId: string) {
  await connectDB();
  return Order.find({ user: userId }).sort({ createdAt: -1 }).lean();
}

export async function getOrderByNumber(orderNumber: string, userId?: string) {
  await connectDB();
  const query: Record<string, unknown> = { orderNumber };
  if (userId) query.user = userId;
  return Order.findOne(query).populate("user", "name email").lean();
}

export async function getWishlistProducts(userId: string) {
  await connectDB();
  const list = await Wishlist.findOne({ user: userId })
    .populate({
      path: "products",
      populate: { path: "category", select: "name slug" },
    })
    .lean();
  return list?.products ?? [];
}

export async function getUserById(id: string) {
  await connectDB();
  return User.findById(id).lean();
}

export async function validateCoupon(code: string, subtotal: number) {
  await connectDB();
  const coupon = await Coupon.findOne({
    code: code.toUpperCase(),
    isActive: true,
  });
  if (!coupon) return { ok: false as const, message: "Invalid coupon code" };
  if (coupon.expiresAt < new Date()) {
    return { ok: false as const, message: "This coupon has expired" };
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    return { ok: false as const, message: "This coupon is no longer available" };
  }
  if (subtotal < coupon.minimumPurchase) {
    return {
      ok: false as const,
      message: `Minimum purchase is $${coupon.minimumPurchase.toFixed(2)}`,
    };
  }

  let discount =
    coupon.discountType === "percentage"
      ? (subtotal * coupon.discountValue) / 100
      : coupon.discountValue;
  if (coupon.maximumDiscount) {
    discount = Math.min(discount, coupon.maximumDiscount);
  }
  discount = Math.min(discount, subtotal);
  return {
    ok: true as const,
    couponId: coupon._id.toString(),
    discount: Math.round(discount * 100) / 100,
  };
}

export async function getAdminStats() {
  await connectDB();
  const [
    totalRevenue,
    totalOrders,
    totalCustomers,
    totalProducts,
    pendingOrders,
    lowStock,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { paymentStatus: "paid", orderStatus: { $ne: "cancelled" } } },
      { $group: { _id: null, sum: { $sum: "$total" } } },
    ]),
    Order.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Product.countDocuments(),
    Order.countDocuments({ orderStatus: "pending" }),
    Product.countDocuments({ stock: { $gt: 0, $lte: 8 } }),
  ]);

  return {
    totalRevenue: totalRevenue[0]?.sum ?? 0,
    totalOrders,
    totalCustomers,
    totalProducts,
    pendingOrders,
    lowStock,
  };
}

export async function getRevenueSeries(days: number) {
  await connectDB();
  const since = new Date();
  since.setDate(since.getDate() - days);

  return Order.aggregate([
    {
      $match: {
        createdAt: { $gte: since },
        paymentStatus: "paid",
        orderStatus: { $ne: "cancelled" },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        revenue: { $sum: "$total" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
}

export async function getTopProducts(limit = 6) {
  await connectDB();
  return Order.aggregate([
    { $match: { orderStatus: { $ne: "cancelled" } } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        name: { $first: "$items.name" },
        sales: { $sum: "$items.quantity" },
        revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
      },
    },
    { $sort: { sales: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: "products",
        localField: "_id",
        foreignField: "_id",
        as: "product",
      },
    },
    {
      $addFields: {
        stock: { $ifNull: [{ $arrayElemAt: ["$product.stock", 0] }, 0] },
        image: { $arrayElemAt: ["$product.images", 0] },
      },
    },
  ]);
}
