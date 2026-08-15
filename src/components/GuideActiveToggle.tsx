"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setGuideActiveAction } from "@/app/actions";

export default function GuideActiveToggle({
  guideId,
  active,
}: {
  guideId: number;
  active: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await setGuideActiveAction(guideId, !active);
          router.refresh();
        })
      }
      className={[
        "rounded-full px-3 py-1.5 font-stamp text-[10.5px] uppercase tracking-wider transition-colors disabled:opacity-40",
        active ? "bg-jade/15 text-jade" : "bg-ink/10 text-ink/50",
      ].join(" ")}
    >
      {pending ? "…" : active ? "Active — click to pause" : "Inactive — click to reactivate"}
    </button>
  );
}
