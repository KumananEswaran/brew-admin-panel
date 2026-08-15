import Link from "next/link";
import { getGuideScorecards } from "@/db/queries";
import { PageHeader, pct } from "@/components/ui";
import RefreshButton from "@/components/RefreshButton";
import SourceBadge from "@/components/SourceBadge";

export const dynamic = "force-dynamic";

export default async function GuidesPage() {
  const scorecards = await getGuideScorecards();

  return (
    <>
      <PageHeader eyebrow="03 · Guides" title="The roster" action={<RefreshButton />} />

      <div className="flex-1 px-6 py-8 sm:px-10">
        <div className="mb-6 flex max-w-2xl flex-wrap items-start gap-3">
          <p className="text-sm text-ink/55">
            Confirmation rate and rebooking rate are the numbers that matter —
            both are checked independently of what a guide reports. Rating is
            shown, but it's the easiest of the three to game, so it's kept
            secondary on purpose.
          </p>
          <SourceBadge>Confirmation + rebooking: customer-sourced</SourceBadge>
        </div>

        {scorecards.length === 0 ? (
          <p className="text-sm text-ink/55">No guides yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {scorecards.map((row) => (
              <Link
                href={"/guides/" + row.guide.id}
                key={row.guide.id}
                className="flex flex-col gap-4 rounded-xl border border-ink/10 bg-milk p-5 transition-colors hover:border-caramel/50"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-display text-lg font-bold tracking-tight">
                      {row.guide.name}
                    </div>
                    <div className="text-xs text-ink/45">{row.guide.phone}</div>
                  </div>
                  <span
                    className={[
                      "rounded-full px-2.5 py-1 font-stamp text-[10px] uppercase tracking-wider",
                      row.guide.active
                        ? "bg-jade/15 text-jade"
                        : "bg-ink/10 text-ink/50",
                    ].join(" ")}
                  >
                    {row.guide.active ? "active" : "inactive"}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 border-t border-ink/10 pt-4">
                  <div>
                    <div className="font-stamp text-[9.5px] uppercase tracking-wider text-ink/40">
                      Tours
                    </div>
                    <div className="tnum mt-1 font-display text-xl font-bold">
                      {row.toursCompleted}
                    </div>
                  </div>
                  <div>
                    <div className="font-stamp text-[9.5px] uppercase tracking-wider text-ink/40">
                      Confirmed
                    </div>
                    <div className="tnum mt-1 font-display text-xl font-bold text-jade">
                      {pct(row.confirmationRate)}
                    </div>
                  </div>
                  <div>
                    <div className="font-stamp text-[9.5px] uppercase tracking-wider text-ink/40">
                      Rebooked
                    </div>
                    <div className="tnum mt-1 font-display text-xl font-bold text-jade">
                      {pct(row.rebookingRate)}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-ink/45">
                  {row.avgRating !== null
                    ? "★ " + row.avgRating.toFixed(1) + " avg rating"
                    : "No ratings yet"}
                </div>

                {row.watchQuality && (
                  <div className="flex items-center gap-1.5 text-xs text-caramel">
                    <span className="h-1.5 w-1.5 rounded-full bg-caramel" />
                    High volume, watch quality
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
