import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-muted-foreground">
        We could not find what you were looking for.
      </p>
      <Link href="/shop" className="mt-6 inline-block rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground">
        Continue shopping
      </Link>
    </div>
  );
}
