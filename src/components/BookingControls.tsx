"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  assignGuideAction,
  setBookingStatusAction,
  markGuideCompletedAction,
} from "@/app/actions";

type Guide = { id: number; name: string };
// "completed" is deliberately not a manually-clickable status here — it
// only happens through the "Mark tour completed" button below, which sets
// guideCompletedAt alongside it. That timestamp is what the guide
// confirmation-rate KPI depends on; setting status to "completed" through
// this pill row alone would silently break that without anyone noticing.
const STATUSES = ["new", "confirmed", "assigned", "cancelled"] as const;

export default function BookingControls({
  bookingId,
  status,
  guideId,
  guides,
}: {
  bookingId: number;
  status: string;
  guideId: number | null;
  guides: Guide[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selectedGuide, setSelectedGuide] = useState(guideId ? String(guideId) : "");

  function run(fn: () => Promise<void>) {
    startTransition(async () => {
      await fn();
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-ink/10 bg-milk p-5">
      <div>
        <div className="mb-2 font-stamp text-[10.5px] uppercase tracking-[0.14em] text-ink/45">
          Status
        </div>
        {status === "completed" && (
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-jade px-3 py-1.5 font-stamp text-[10.5px] uppercase tracking-wide text-milk">
            ✓ Completed by guide
          </div>
        )}
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((s) => (
            <button
              key={s}
              disabled={pending}
              onClick={() => run(() => setBookingStatusAction(bookingId, s))}
              className={[
                "rounded-full px-3 py-1.5 font-stamp text-[10.5px] uppercase tracking-wide transition-colors disabled:opacity-40",
                status === s
                  ? "bg-ink text-milk"
                  : "border border-ink/15 text-ink/60 hover:border-ink/35",
              ].join(" ")}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 font-stamp text-[10.5px] uppercase tracking-[0.14em] text-ink/45">
          Guide
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedGuide}
            disabled={pending}
            onChange={(e) => {
              const v = e.target.value;
              setSelectedGuide(v);
              run(() => assignGuideAction(bookingId, v ? Number(v) : null));
            }}
            className="flex-1 rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm"
          >
            <option value="">Unassigned</option>
            {guides.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {status === "assigned" && (
        <button
          disabled={pending}
          onClick={() => run(() => markGuideCompletedAction(bookingId))}
          className="rounded-full bg-jade px-4 py-2 font-stamp text-xs uppercase tracking-wide text-milk disabled:opacity-40"
        >
          Mark tour completed
        </button>
      )}
    </div>
  );
}
