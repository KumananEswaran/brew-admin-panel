"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setIssueStatusAction } from "@/app/actions";

const NEXT: Record<string, { label: string; status: "open" | "acknowledged" | "resolved" } | null> = {
  open: { label: "Acknowledge", status: "acknowledged" },
  acknowledged: { label: "Mark resolved", status: "resolved" },
  resolved: null,
};

export default function IssueActions({
  issueId,
  status,
}: {
  issueId: number;
  status: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const next = NEXT[status];

  if (!next) return <span className="text-xs text-ink/35">Closed out</span>;

  return (
    <button
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await setIssueStatusAction(issueId, next.status);
          router.refresh();
        })
      }
      className="rounded-full border border-ink/15 px-3 py-1.5 font-stamp text-[10.5px] uppercase tracking-wide text-ink/70 transition-colors hover:border-ink/35 disabled:opacity-40"
    >
      {pending ? "…" : next.label}
    </button>
  );
}
