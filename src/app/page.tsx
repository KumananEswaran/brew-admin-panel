import Link from "next/link";
import {
  getOverviewStats,
  getTicketRail,
  getToursLiveNow,
  getSatisfactionTrend,
} from "@/db/queries";

// This page only ever reads straight from Postgres — no cookies/headers/
// searchParams — so Next.js would otherwise treat it as safe to prerender
// once at build time and freeze it. Force it to actually query on every
// request instead, or new bookings never show up after deploy.
export const dynamic = "force-dynamic";
import {PageHeader, StatTile, RM, fmtDate} from "@/components/ui";
import RefreshButton from "@/components/RefreshButton";

const RAIL_COLUMNS = [
  {status: "new", label: "New order", hint: "Just came in"},
  {status: "confirmed", label: "Confirmed", hint: "Paid, needs a guide"},
  {status: "assigned", label: "Assigned", hint: "Guide's got it"},
  {status: "completed", label: "Completed", hint: "Served"},
] as const;

export default async function OverviewPage() {
  const [stats, rail, liveNow, satisfaction] = await Promise.all([
    getOverviewStats(),
    getTicketRail(),
    getToursLiveNow(),
    getSatisfactionTrend(),
  ]);

  const tierBreakdown = Object.entries(liveNow.byTier)
    .map(([tier, n]) => tier + " " + n)
    .join(" · ");

  return (
    <>
      <PageHeader
        eyebrow="Back of house"
        title="Overview"
        action={<RefreshButton />}
      />

      <div className="flex flex-1 flex-col gap-8 px-6 py-8 sm:px-10">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <StatTile
            label="Total bookings"
            value={String(stats.totalBookings)}
          />
          <StatTile label="Revenue" value={RM(stats.revenue)} sub="all time" />
          <StatTile
            label="Open issues"
            value={String(stats.openIssues)}
            sub={stats.openIssues > 0 ? "needs attention" : "all clear"}
          />
          <StatTile label="Active guides" value={String(stats.activeGuides)} />
          <StatTile
            label="Tours live now"
            value={String(liveNow.count)}
            sub={tierBreakdown || "none right now"}
          />
          <StatTile
            label="Satisfaction (7d)"
            value={
              satisfaction.current !== null
                ? satisfaction.current.toFixed(1)
                : "—"
            }
            sub={
              satisfaction.n === 0
                ? "no ratings this week"
                : satisfaction.delta === null
                  ? satisfaction.n + " ratings"
                  : (satisfaction.delta >= 0 ? "↑ " : "↓ ") +
                    Math.abs(satisfaction.delta).toFixed(1) +
                    " vs last week"
            }
          />
        </div>

        <div>
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-display text-lg font-bold tracking-tight">
              The rail
            </h2>
            <span className="text-xs text-ink/45">
              Read it like an order chit — code, name, party, date.
            </span>
          </div>

          <div className="grid gap-4 overflow-x-auto pb-2 sm:grid-cols-2 lg:grid-cols-4">
            {RAIL_COLUMNS.map((col) => {
              const tickets = rail.filter((t) => t.status === col.status);
              return (
                <div key={col.status} className="min-w-0">
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="font-stamp text-[11px] uppercase tracking-wider text-ink/60">
                      {col.label}
                    </span>
                    <span className="tnum font-stamp text-[11px] text-ink/35">
                      {tickets.length}
                    </span>
                  </div>
                  <p className="mb-3 text-[11px] text-ink/40">{col.hint}</p>
                  <div className="flex flex-col gap-2">
                    {tickets.length === 0 && (
                      <div className="rounded-lg border border-dashed border-ink/15 px-3 py-4 text-center text-xs text-ink/35">
                        Nothing here
                      </div>
                    )}
                    {tickets.map((t) => (
                      <Link
                        key={t.id}
                        href={"/bookings/" + t.id}
                        className="block rounded-lg border border-ink/10 bg-milk px-3 py-2.5 transition-colors hover:border-caramel/50"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-stamp text-[10px] uppercase tracking-wider text-caramel">
                            {t.packageCode}
                          </span>
                          <span className="font-stamp text-[10px] text-ink/40">
                            #{t.id}
                          </span>
                        </div>
                        <div className="mt-1 font-display text-sm font-bold tracking-tight">
                          {t.customerName}
                        </div>
                        <div className="mt-0.5 flex items-center justify-between text-[11px] text-ink/50">
                          <span>
                            {t.pax} pax · {fmtDate(t.tourDate)}
                          </span>
                        </div>
                        {t.guideName && (
                          <div className="mt-1 text-[11px] text-jade">
                            {t.guideName}
                          </div>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
