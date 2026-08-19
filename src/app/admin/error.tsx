"use client";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div>
      <h1 className="text-xl font-semibold">Admin error</h1>
      <button className="mt-4 underline" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
