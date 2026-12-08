"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div>
      <h2 className="text-heading font-semibold">문제가 발생했어요.</h2>
      <button
        onClick={() => retry()}
        className="mt-4 rounded border border-black/20 px-3 py-1 text-body dark:border-white/20"
      >
        다시 시도
      </button>
    </div>
  );
}
