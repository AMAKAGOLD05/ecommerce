"use client";

import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema, type ProductInput } from "@/lib/validations";
import { saveProductAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export function ProductForm({
  categories,
  product,
}: {
  categories: { _id: string; name: string }[];
  product?: Partial<ProductInput> & { _id?: string };
}) {
  const router = useRouter();
  const form = useForm<ProductInput>({
    resolver: zodResolver(productSchema) as Resolver<ProductInput>,
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      shortDescription: product?.shortDescription ?? "",
      price: product?.price ?? 0,
      compareAtPrice: product?.compareAtPrice ?? undefined,
      category: product?.category ?? categories[0]?._id,
      brand: product?.brand ?? "",
      sku: product?.sku ?? "",
      stock: product?.stock ?? 0,
      sizes: product?.sizes ?? [],
      colors: product?.colors ?? [],
      images: product?.images ?? [],
      isFeatured: product?.isFeatured ?? false,
      isBestSeller: product?.isBestSeller ?? false,
      isNew: product?.isNew ?? false,
      status: product?.status ?? "active",
    },
  });

  async function onSubmit(values: ProductInput) {
    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => {
      if (k === "sizes" || k === "colors") fd.set(k, (v as string[]).join(","));
      else if (k === "images") fd.set(k, (v as string[]).join("\n"));
      else if (typeof v === "boolean") {
        if (v) fd.set(k, "on");
      } else if (v != null) fd.set(k, String(v));
    });
    const res = await saveProductAction(fd, product?._id);
    if (res.error) toast.error(res.error);
    else {
      toast.success(res.success);
      router.push("/admin/products");
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-3xl space-y-4">
      {(
        [
          ["name", "Name"],
          ["shortDescription", "Short Description"],
          ["brand", "Brand"],
          ["sku", "SKU"],
        ] as const
      ).map(([name, label]) => (
        <div key={name}>
          <Label htmlFor={name}>{label}</Label>
          <Input id={name} {...form.register(name)} className="mt-1" />
          {form.formState.errors[name] && (
            <p className="mt-1 text-xs text-red-600">{form.formState.errors[name]?.message}</p>
          )}
        </div>
      ))}
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...form.register("description")} className="mt-1" />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <Label htmlFor="price">Price</Label>
          <Input id="price" type="number" step="0.01" {...form.register("price")} className="mt-1" />
        </div>
        <div>
          <Label htmlFor="compareAtPrice">Compare Price</Label>
          <Input id="compareAtPrice" type="number" step="0.01" {...form.register("compareAtPrice")} className="mt-1" />
        </div>
        <div>
          <Label htmlFor="stock">Stock</Label>
          <Input id="stock" type="number" {...form.register("stock")} className="mt-1" />
        </div>
      </div>
      <div>
        <Label htmlFor="category">Category</Label>
        <select id="category" className="mt-1 h-10 w-full rounded-lg border px-2" {...form.register("category")}>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="sizes">Sizes (comma separated)</Label>
        <Input
          id="sizes"
          className="mt-1"
          defaultValue={(product?.sizes ?? []).join(", ")}
          onChange={(e) =>
            form.setValue(
              "sizes",
              e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
            )
          }
        />
      </div>
      <div>
        <Label htmlFor="colors">Colors (comma separated)</Label>
        <Input
          id="colors"
          className="mt-1"
          defaultValue={(product?.colors ?? []).join(", ")}
          onChange={(e) =>
            form.setValue(
              "colors",
              e.target.value.split(",").map((s) => s.trim()).filter(Boolean)
            )
          }
        />
      </div>
      <div>
        <Label htmlFor="images">Images (one URL per line)</Label>
        <Textarea
          id="images"
          className="mt-1"
          defaultValue={(product?.images ?? []).join("\n")}
          onChange={(e) =>
            form.setValue(
              "images",
              e.target.value.split("\n").map((s) => s.trim()).filter(Boolean)
            )
          }
        />
      </div>
      <div>
        <Label htmlFor="status">Status</Label>
        <select id="status" className="mt-1 h-10 w-full rounded-lg border px-2" {...form.register("status")}>
          <option value="active">active</option>
          <option value="draft">draft</option>
          <option value="archived">archived</option>
        </select>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...form.register("isFeatured")} /> Featured
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...form.register("isBestSeller")} /> Best seller
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...form.register("isNew")} /> New arrival
      </label>
      <Button type="submit">Save product</Button>
    </form>
  );
}
