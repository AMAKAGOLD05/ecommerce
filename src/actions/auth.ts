"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { signIn, signOut } from "@/lib/auth";
import { registerSchema, loginSchema } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";
import { sanitizeString } from "@/lib/utils";

export async function registerAction(formData: FormData) {
  const limited = rateLimit("register", 8, 60_000);
  if (!limited.success) {
    return { error: "Too many attempts. Please try again shortly." };
  }

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  await connectDB();
  const exists = await User.findOne({ email: parsed.data.email.toLowerCase() });
  if (exists) return { error: "An account with this email already exists." };

  const password = await bcrypt.hash(parsed.data.password, 12);
  await User.create({
    name: sanitizeString(parsed.data.name),
    email: parsed.data.email.toLowerCase(),
    password,
    role: "customer",
  });

  await signIn("credentials", {
    email: parsed.data.email,
    password: parsed.data.password,
    redirect: false,
  });

  redirect("/account");
}

export async function loginAction(formData: FormData) {
  const limited = rateLimit(`login:${String(formData.get("email"))}`, 10, 60_000);
  if (!limited.success) {
    return { error: "Too many attempts. Please try again shortly." };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const callbackUrl = String(formData.get("callbackUrl") || "/account");

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid email or password." };
    }
    throw error;
  }

  redirect(callbackUrl.startsWith("/") ? callbackUrl : "/account");
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
