import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function discountPercent(price: number, compareAtPrice?: number | null) {
  if (!compareAtPrice || compareAtPrice <= price) return 0;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}

export function generateOrderNumber() {
  const now = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SH-${now}-${rand}`;
}

export function sanitizeString(value: string) {
  return value.replace(/[<>]/g, "").trim();
}

export function stockLabel(stock: number) {
  if (stock <= 0) return "Out of Stock";
  if (stock <= 8) return "Low Stock";
  return "In Stock";
}

export function calcOrderTotals(input: {
  subtotal: number;
  shipping: number;
  taxRate?: number;
  discount?: number;
}) {
  const tax = Math.round(input.subtotal * (input.taxRate ?? 0.08) * 100) / 100;
  const discount = input.discount ?? 0;
  const total = Math.max(
    0,
    Math.round((input.subtotal + input.shipping + tax - discount) * 100) / 100
  );
  return { tax, discount, total };
}
