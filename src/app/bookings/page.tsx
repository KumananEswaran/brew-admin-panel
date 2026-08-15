import Link from "next/link";
import { getBookings } from "@/db/queries";

export const dynamic = "force-dynamic";
import { PageHeader, BookingStatusPill, RM, fmtDate } from "@/components/ui";
import RefreshButton from "@/components/RefreshButton";

export default async function BookingsPage() {
  const rows = await getBookings();

  return (
    <>
      <PageHeader eyebrow="02 · Bookings" title="Every order, one list" action={<RefreshButton />} />

      <div className="flex-1 px-6 py-8 sm:px-10">
        {rows.length === 0 ? (
          <p className="text-sm text-ink/55">No bookings yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-ink/10 bg-milk">
            <table className="w-full min-w-[860px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-left font-stamp text-[10.5px] uppercase tracking-wider text-ink/45">
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Package</th>
                  <th className="px-4 py-3">Pax</th>
                  <th className="px-4 py-3">Tour date</th>
                  <th className="px-4 py-3">Guide</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-ink/5 last:border-0 hover:bg-milk-2/60"
                  >
                    <td className="px-4 py-3">
                      <Link href={"/bookings/" + b.id} className="font-medium hover:text-caramel">
                        {b.customerName}
                      </Link>
                      <div className="text-xs text-ink/45">{b.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-stamp text-xs uppercase tracking-wide text-caramel">
                        {b.packageCode}
                      </span>
                    </td>
                    <td className="tnum px-4 py-3">{b.pax}</td>
                    <td className="tnum px-4 py-3">{fmtDate(b.tourDate)}</td>
                    <td className="px-4 py-3 text-ink/70">{b.guideName ?? "—"}</td>
                    <td className="px-4 py-3">
                      <BookingStatusPill status={b.status} />
                    </td>
                    <td className="tnum px-4 py-3 text-right">{RM(b.totalPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
