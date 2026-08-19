import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { config } from "dotenv";
import { resolve } from "path";

config({ path: resolve(process.cwd(), ".env.local") });
config({ path: resolve(process.cwd(), ".env") });

import { connectDB } from "../src/lib/mongodb";
import { User } from "../src/models/User";
import { Category } from "../src/models/Category";
import { Product } from "../src/models/Product";
import { Order } from "../src/models/Order";
import { Review } from "../src/models/Review";
import { Coupon } from "../src/models/Coupon";
import { Wishlist } from "../src/models/Wishlist";
import { slugify, generateOrderNumber } from "../src/lib/utils";

const images = [
  "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1507473883505-de8ba1f1d1d1?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=800&q=80",
];

const categoryDefs = [
  { name: "Fashion", description: "Apparel and seasonal looks for every style.", image: images[5] },
  { name: "Electronics", description: "Headphones, audio and everyday tech.", image: images[1] },
  { name: "Beauty", description: "Skincare, fragrance and self-care essentials.", image: images[7] },
  { name: "Shoes", description: "Sneakers, boots and everyday footwear.", image: images[2] },
  { name: "Accessories", description: "Bags, watches, sunglasses and more.", image: images[0] },
  { name: "Home & Living", description: "Lighting, decor and comfort for home.", image: images[8] },
  { name: "Sports", description: "Fitness wearables and active gear.", image: images[3] },
  { name: "Gadgets", description: "Smart accessories and portable devices.", image: images[6] },
];

const namedProducts = [
  { name: "Premium Leather Backpack", brand: "Alder", price: 189, compare: 249, cat: "Accessories" },
  { name: "Wireless Noise Cancelling Headphones", brand: "Pulse", price: 229, compare: 299, cat: "Electronics" },
  { name: "Classic Sneakers", brand: "Stride", price: 98, compare: 128, cat: "Shoes" },
  { name: "Smart Fitness Watch", brand: "Pulse", price: 159, compare: 199, cat: "Sports" },
  { name: "Minimalist Wristwatch", brand: "Alder", price: 175, compare: 220, cat: "Accessories" },
  { name: "Cotton Oversized T-Shirt", brand: "Northline", price: 34, compare: 48, cat: "Fashion" },
  { name: "Portable Bluetooth Speaker", brand: "Pulse", price: 79, compare: 99, cat: "Gadgets" },
  { name: "Luxury Face Serum", brand: "Lumen", price: 68, compare: 88, cat: "Beauty" },
  { name: "LED Desk Lamp", brand: "Hearth", price: 54, compare: 72, cat: "Home & Living" },
  { name: "Classic Sunglasses", brand: "Alder", price: 89, compare: 120, cat: "Accessories" },
];

const extraNames = [
  "Merino Knit Sweater", "Slim Fit Chinos", "Linen Summer Shirt", "Quilted Bomber Jacket",
  "Silk Scarf", "Canvas Tote Bag", "Studio Wireless Earbuds", "4K Action Camera",
  "USB-C Hub", "Mechanical Keyboard", "Hydrating Night Cream", "Vitamin C Cleanser",
  "Matte Lip Color", "Hair Repair Oil", "Trail Running Shoes", "Suede Chelsea Boots",
  "Platform Sandals", "Court Trainers", "Leather Belt", "Gold Hoop Earrings",
  "Wool Throw Blanket", "Ceramic Pour-Over Set", "Aroma Diffuser", "Oak Side Table",
  "Resistance Band Set", "Yoga Mat Pro", "Insulated Water Bottle", "Compact Tripod",
  "MagSafe Power Bank", "Smart Plug Duo", "Wireless Charging Pad", "Noise Isolating Ear Tips",
  "Denim Trucker Jacket", "Cashmere Beanie", "Performance Hoodie", "Everyday Backpack Mini",
  "Studio Ring Light", "Portable Monitor Stand", "Body Brush Set", "SPF Daily Moisturizer",
];

async function seed() {
  if (process.env.NODE_ENV === "production") {
    console.error("Refusing to seed in production.");
    process.exit(1);
  }

  console.log("Connecting to MongoDB...");
  await connectDB();

  console.log("Clearing development collections...");
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Order.deleteMany({}),
    Review.deleteMany({}),
    Coupon.deleteMany({}),
    Wishlist.deleteMany({}),
  ]);

  const categories = await Category.insertMany(
    categoryDefs.map((c) => ({
      ...c,
      slug: slugify(c.name),
      status: "active",
      productCount: 0,
    }))
  );
  const catByName = Object.fromEntries(categories.map((c) => [c.name, c]));

  const productPayloads = [
    ...namedProducts.map((p, i) => ({
      ...p,
      image: images[i % images.length],
    })),
    ...extraNames.map((name, i) => {
      const cats = categoryDefs.map((c) => c.name);
      const brands = ["Alder", "Pulse", "Northline", "Lumen", "Hearth", "Stride"];
      const cat = cats[i % cats.length];
      const price = 29 + ((i * 13) % 220);
      return {
        name,
        brand: brands[i % brands.length],
        price,
        compare: Math.round(price * 1.25),
        cat,
        image: images[i % images.length],
      };
    }),
  ].slice(0, 50);

  const products = await Product.insertMany(
    productPayloads.map((p, i) => ({
      name: p.name,
      slug: slugify(p.name),
      description: `${p.name} is crafted for everyday use with premium materials, thoughtful details and a refined finish that feels at home in a modern wardrobe or workspace.`,
      shortDescription: `Premium ${p.name.toLowerCase()} from ${p.brand}.`,
      price: p.price,
      compareAtPrice: p.compare,
      category: catByName[p.cat]._id,
      brand: p.brand,
      images: [p.image, images[(i + 3) % images.length]],
      sku: `SH-${String(i + 1).padStart(4, "0")}`,
      stock: 4 + ((i * 7) % 60),
      sizes: p.cat === "Fashion" || p.cat === "Shoes" ? ["XS", "S", "M", "L", "XL"] : [],
      colors: ["Black", "Sand", "Navy"].slice(0, 1 + (i % 3)),
      rating: 3.8 + ((i % 12) / 10),
      reviewCount: 0,
      isFeatured: i < 8,
      isBestSeller: i % 5 === 0,
      isNew: i % 4 === 0,
      status: "active",
    }))
  );

  for (const cat of categories) {
    cat.productCount = products.filter(
      (p) => p.category.toString() === cat._id.toString()
    ).length;
    await cat.save();
  }

  const adminPass = await bcrypt.hash("Admin123!", 12);
  const customerPass = await bcrypt.hash("Customer123!", 12);

  const adminUser = await User.create({
    name: "ShopHub Admin",
    email: "admin@shophub.com",
    password: adminPass,
    role: "admin",
    phone: "+1-555-0100",
    isActive: true,
  });

  const demoCustomer = await User.create({
    name: "Alex Rivera",
    email: "customer@shophub.com",
    password: customerPass,
    role: "customer",
    phone: "+1-555-0142",
    addresses: [
      {
        label: "Home",
        firstName: "Alex",
        lastName: "Rivera",
        address: "128 Market Street",
        city: "Austin",
        state: "TX",
        country: "USA",
        postalCode: "78701",
        phone: "+1-555-0142",
        isDefault: true,
      },
    ],
    isActive: true,
  });

  const firstNames = ["Maya", "Jordan", "Sam", "Priya", "Chris", "Elena", "Noah", "Ava", "Liam", "Sofia", "Owen", "Nina", "Kai", "Grace"];
  const customers = [demoCustomer];
  for (let i = 0; i < 14; i++) {
    const name = `${firstNames[i]} Chen`.replace("Chen", ["Patel", "Nguyen", "Brooks", "Kim", "Walsh"][i % 5]);
    customers.push(
      await User.create({
        name,
        email: `customer${i + 2}@shophub.com`,
        password: await bcrypt.hash("Customer123!", 10),
        role: "customer",
        phone: `+1-555-01${String(20 + i).padStart(2, "0")}`,
        isActive: i !== 12,
        addresses: [
          {
            firstName: firstNames[i],
            lastName: "Shopper",
            address: `${100 + i} Oak Avenue`,
            city: "Denver",
            state: "CO",
            country: "USA",
            postalCode: `80${String(200 + i)}`,
            isDefault: true,
          },
        ],
      })
    );
  }

  const statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"] as const;
  const pay = ["pending", "paid", "paid", "paid", "refunded", "failed"] as const;

  for (let i = 0; i < 30; i++) {
    const user = customers[i % customers.length];
    const itemCount = 1 + (i % 3);
    const items = Array.from({ length: itemCount }, (_, j) => {
      const product = products[(i + j * 3) % products.length];
      const qty = 1 + (j % 2);
      return {
        product: product._id,
        name: product.name,
        slug: product.slug,
        image: product.images[0],
        price: product.price,
        quantity: qty,
      };
    });
    const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);
    const shipping = i % 4 === 0 ? 18 : 6.99;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const discount = i % 6 === 0 ? 15 : 0;
    const createdAt = new Date(Date.now() - i * 86400000 * 2);
    await Order.create({
      orderNumber: generateOrderNumber() + i,
      user: user._id,
      items,
      subtotal,
      shipping,
      tax,
      discount,
      total: Math.max(0, subtotal + shipping + tax - discount),
      shippingAddress: {
        firstName: user.name.split(" ")[0],
        lastName: user.name.split(" ")[1] || "Customer",
        address: "128 Market Street",
        city: "Austin",
        state: "TX",
        country: "USA",
        postalCode: "78701",
        email: user.email,
      },
      deliveryMethod: i % 4 === 0 ? "express" : "standard",
      paymentMethod: "mock",
      paymentStatus: pay[i % pay.length],
      orderStatus: statuses[i % statuses.length],
      createdAt,
      updatedAt: createdAt,
    });
  }

  const reviewComments = [
    "Excellent quality and arrived quickly.",
    "Looks even better in person. Would buy again.",
    "Comfortable, well made, and true to size.",
    "Great value for the price.",
    "Packaging was premium and the product feels durable.",
  ];

  let reviewIndex = 0;
  for (const product of products.slice(0, 20)) {
    const reviews = [];
    for (let j = 0; j < 2; j++) {
      const user = customers[(reviewIndex + j) % customers.length];
      reviews.push({
        product: product._id,
        user: user._id,
        rating: 4 + ((reviewIndex + j) % 2),
        comment: reviewComments[(reviewIndex + j) % reviewComments.length],
        status: j === 0 ? "approved" : reviewIndex % 5 === 0 ? "pending" : "approved",
      });
    }
    await Review.insertMany(reviews);
    const approved = reviews.filter((r) => r.status === "approved");
    product.reviewCount = approved.length;
    product.rating =
      Math.round(
        (approved.reduce((s, r) => s + r.rating, 0) / approved.length) * 10
      ) / 10;
    await product.save();
    reviewIndex += 2;
  }

  const couponDefs = [
    { code: "WELCOME10", description: "10% off first order", type: "percentage", value: 10, min: 0 },
    { code: "SAVE20", description: "$20 off orders over $100", type: "fixed", value: 20, min: 100 },
    { code: "MEGA40", description: "40% off selected products", type: "percentage", value: 40, min: 50 },
    { code: "FREESHIP", description: "$7 shipping credit", type: "fixed", value: 7, min: 40 },
    { code: "BEAUTY15", description: "15% off beauty", type: "percentage", value: 15, min: 30 },
    { code: "GADGET25", description: "$25 off gadgets", type: "fixed", value: 25, min: 80 },
    { code: "HOME12", description: "12% off home", type: "percentage", value: 12, min: 45 },
    { code: "VIP30", description: "VIP 30% off", type: "percentage", value: 30, min: 150 },
    { code: "FLASH50", description: "$50 flash sale", type: "fixed", value: 50, min: 200 },
    { code: "SPRING5", description: "$5 seasonal perk", type: "fixed", value: 5, min: 25 },
  ];

  await Coupon.insertMany(
    couponDefs.map((c, i) => ({
      code: c.code,
      description: c.description,
      discountType: c.type,
      discountValue: c.value,
      minimumPurchase: c.min,
      maximumDiscount: c.type === "percentage" ? 80 : undefined,
      expiresAt: new Date(Date.now() + (60 + i * 10) * 86400000),
      usageLimit: 100,
      usedCount: i * 2,
      isActive: i !== 9,
    }))
  );

  await Wishlist.create({
    user: demoCustomer._id,
    products: products.slice(0, 5).map((p) => p._id),
  });

      console.log("Admin created:", adminUser.email);
  console.log("Admin: admin@shophub.com / Admin123!");
  console.log("Customer: customer@shophub.com / Customer123!");
  console.log("These demo credentials must be changed before production.");
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
