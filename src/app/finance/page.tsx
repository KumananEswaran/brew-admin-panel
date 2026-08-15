import { getFinanceByTier } from "@/db/queries";

export const dynamic = "force-dynamic";
import { PageHeader, StatTile, RM } from "@/components/ui";
import RefreshButton from "@/components/RefreshButton";

const TIER_COLOR: Record<string, string> = {
  "KOPI-O": "bg-ink/25",
  "KOPI-C": "bg-caramel",
  "KOPI TARIK": "bg-jade",
};

export default async function FinancePage() {
  const rows = await getFinanceByTier();
  const total = rows.reduce((s, r) => s + r.revenue, 0);
  const totalBookings = rows.reduce((s, r) => s + r.n, 0);
  const max = Math.max(1, ...rows.map((r) => r.revenue));

  return (
    <>
      <PageHeader eyebrow="04 · Finance" title="Revenue by tier" action={<RefreshButton />} />

      <div className="flex-1 px-6 py-8 sm:px-10">
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <StatTile label="Total revenue" value={RM(total)} sub="excludes cancelled" />
          <StatTile label="Bookings counted" value={String(totalBookings)} />
          <StatTile
            label="Average order"
            value={totalBookings > 0 ? RM(total / totalBookings) : "—"}
          />
        </div>

        {rows.length === 0 ? (
          <p className="text-sm text-ink/55">No revenue yet.</p>
        ) : (
          <div className="flex flex-col gap-5 rounded-xl border border-ink/10 bg-milk p-6">
            {rows
              .sort((a, b) => b.revenue - a.revenue)
              .map((r) => (
                <div key={r.packageCode}>
                  <div className="mb-1.5 flex items-baseline justify-between">
                    <span className="font-stamp text-xs uppercase tracking-wide text-ink/70">
                      {r.packageCode}
                    </span>
                    <span className="tnum text-sm">
                      {RM(r.revenue)}{" "}
                      <span className="text-ink/40">· {r.n} booked</span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-ink/10">
                    <div
                      className={
                        "h-full rounded-full " +
                        (TIER_COLOR[r.packageCode] ?? "bg-ink/40")
                      }
                      style={{ width: (r.revenue / max) * 100 + "%" }}
                    />
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </>
  );
}
