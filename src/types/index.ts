import type { Types } from "mongoose";

export type UserRole = "customer" | "admin";
export type ProductStatus = "active" | "draft" | "archived";
export type CategoryStatus = "active" | "inactive";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type ReviewStatus = "pending" | "approved" | "rejected";
export type DiscountType = "percentage" | "fixed";
export type PaymentMethod = "mock" | "stripe";
export type DeliveryMethod = "standard" | "express";

export interface Address {
  _id?: string;
  label?: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone?: string;
  isDefault?: boolean;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  stock: number;
}

export type Id = string | Types.ObjectId;
