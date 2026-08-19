"use client";

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-muted-foreground">
        {error.message?.includes("MongoDB")
          ? error.message
          : "Please try again. If the problem continues, come back later."}
      </p>
      <button
        className="mt-6 rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground"
        onClick={() => retry()}
      >
        Try again
      </button>
    </div>
  );
}
