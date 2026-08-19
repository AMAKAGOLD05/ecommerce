"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { User } from "@/models/User";
import { addressSchema, profileSchema } from "@/lib/validations";
import { sanitizeString } from "@/lib/utils";

export async function updateProfileAction(formData: FormData) {
  const user = await requireUser();
  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
    avatar: formData.get("avatar") || "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid profile" };
  }

  await connectDB();
  await User.findByIdAndUpdate(user.id, {
    name: sanitizeString(parsed.data.name),
    phone: parsed.data.phone ? sanitizeString(parsed.data.phone) : "",
    avatar: parsed.data.avatar || "",
  });
  revalidatePath("/account/settings");
  return { success: "Profile updated." };
}

export async function addAddressAction(formData: FormData) {
  const user = await requireUser();
  const parsed = addressSchema.safeParse({
    label: formData.get("label"),
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    address: formData.get("address"),
    city: formData.get("city"),
    state: formData.get("state"),
    country: formData.get("country"),
    postalCode: formData.get("postalCode"),
    phone: formData.get("phone"),
    isDefault: formData.get("isDefault") === "on",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid address" };
  }

  await connectDB();
  const doc = await User.findById(user.id);
  if (!doc) return { error: "User not found" };
  if (parsed.data.isDefault) {
    doc.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }
  doc.addresses.push(parsed.data);
  await doc.save();
  revalidatePath("/account/addresses");
  return { success: "Address saved." };
}

export async function deleteAddressAction(addressId: string) {
  const user = await requireUser();
  await connectDB();
  await User.findByIdAndUpdate(user.id, {
    $pull: { addresses: { _id: addressId } },
  });
  revalidatePath("/account/addresses");
}
