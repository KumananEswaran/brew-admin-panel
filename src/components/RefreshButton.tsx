"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function RefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      onClick={() => startTransition(() => router.refresh())}
      className="rounded-full border border-ink/15 px-4 py-2 font-stamp text-xs uppercase tracking-wide text-ink/70 transition-colors hover:border-ink/35 hover:text-ink"
    >
      {pending ? "Refreshing…" : "Refresh"}
    </button>
  );
}
