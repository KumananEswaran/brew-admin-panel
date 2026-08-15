import Link from "next/link";
import { notFound } from "next/navigation";
import { getGuideDetail } from "@/db/queries";
import { PageHeader, BookingStatusPill, RM, fmtDate, pct } from "@/components/ui";
import GuideActiveToggle from "@/components/GuideActiveToggle";
import SourceBadge from "@/components/SourceBadge";

export const dynamic = "force-dynamic";

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getGuideDetail(Number(id));
  if (!data) notFound();

  const { guide, toursCompleted, confirmationRate, rebookingRate, avgRating, bookings, reviews } = data;

  return (
    <>
      <PageHeader
        eyebrow={"Guide #" + guide.id}
        title={guide.name}
        action={
          <Link
            href="/guides"
            className="font-stamp text-xs uppercase tracking-wide text-ink/50 hover:text-ink"
          >
            ← All guides
          </Link>
        }
      />

      <div className="flex-1 px-6 py-8 sm:px-10">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="flex flex-col gap-6">
            <div className="rounded-xl border border-ink/10 bg-milk p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  <div>
                    <dt className="text-xs text-ink/45">Phone</dt>
                    <dd>{guide.phone ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink/45">Email</dt>
                    <dd>{guide.email ?? "—"}</dd>
                  </div>
                </dl>
                <GuideActiveToggle guideId={guide.id} active={guide.active} />
              </div>
              {guide.notes && (
                <p className="mt-4 border-t border-ink/10 pt-4 text-sm text-ink/65">
                  {guide.notes}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-ink/10 bg-milk p-5">
              <div className="font-stamp text-[10.5px] uppercase tracking-[0.14em] text-ink/45">
                Bookings assigned
              </div>
              {bookings.length === 0 ? (
                <p className="mt-2 text-sm text-ink/55">
                  Nothing assigned to this guide yet.
                </p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-ink/10 text-left font-stamp text-[10px] uppercase tracking-wider text-ink/40">
                        <th className="py-2 pr-3">Customer</th>
                        <th className="py-2 pr-3">Package</th>
                        <th className="py-2 pr-3">Tour date</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2 pr-3 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => (
                        <tr key={b.id} className="border-b border-ink/5 last:border-0">
                          <td className="py-2.5 pr-3">
                            <Link
                              href={"/bookings/" + b.id}
                              className="font-medium hover:text-caramel"
                            >
                              {b.customerName}
                            </Link>
                          </td>
                          <td className="py-2.5 pr-3">
                            <span className="font-stamp text-xs uppercase tracking-wide text-caramel">
                              {b.packageCode}
                            </span>
                          </td>
                          <td className="tnum py-2.5 pr-3">{fmtDate(b.tourDate)}</td>
                          <td className="py-2.5 pr-3">
                            <BookingStatusPill status={b.status} />
                          </td>
                          <td className="tnum py-2.5 pr-3 text-right">{RM(b.totalPrice)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-ink/10 bg-milk p-5">
              <div className="flex items-center gap-2">
                <span className="font-stamp text-[10.5px] uppercase tracking-[0.14em] text-ink/45">
                  Reviews
                </span>
                <SourceBadge>Customer-sourced</SourceBadge>
              </div>
              {reviews.length === 0 ? (
                <p className="mt-2 text-sm text-ink/55">
                  No feedback submitted for this guide's trips yet.
                </p>
              ) : (
                <div className="mt-3 flex flex-col gap-3">
                  {reviews.map((r, i) => (
                    <div key={i} className="rounded-lg bg-milk-2/60 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-caramel">
                          {"★".repeat(r.rating)}
                          <span className="text-ink/20">{"★".repeat(5 - r.rating)}</span>
                        </span>
                        <span className="font-stamp text-[10px] uppercase tracking-wide text-ink/40">
                          {r.customerName} · {r.packageCode}
                        </span>
                      </div>
                      {r.comment && (
                        <p className="mt-1.5 text-sm text-ink/75">&ldquo;{r.comment}&rdquo;</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-5 rounded-xl border border-ink/10 bg-milk p-5">
            <div className="font-stamp text-[10.5px] uppercase tracking-[0.14em] text-ink/45">
              Scorecard
            </div>
            <div>
              <div className="font-stamp text-[10px] uppercase tracking-wider text-ink/40">
                Tours completed
              </div>
              <div className="tnum mt-1 font-display text-3xl font-bold tracking-tight">
                {toursCompleted}
              </div>
            </div>
            <div>
              <div className="font-stamp text-[10px] uppercase tracking-wider text-ink/40">
                Confirmation rate
              </div>
              <div className="tnum mt-1 font-display text-3xl font-bold tracking-tight text-jade">
                {pct(confirmationRate)}
              </div>
              <p className="mt-1 text-xs text-ink/45">
                Guide marked done <em>and</em> customer independently confirmed it.
              </p>
            </div>
            <div>
              <div className="font-stamp text-[10px] uppercase tracking-wider text-ink/40">
                Rebooking rate
              </div>
              <div className="tnum mt-1 font-display text-3xl font-bold tracking-tight text-jade">
                {pct(rebookingRate)}
              </div>
              <p className="mt-1 text-xs text-ink/45">
                Customers who booked this guide again, weeks or months later —
                a real decision, not a rating given on the spot.
              </p>
            </div>
            <div className="border-t border-ink/10 pt-4 text-sm text-ink/55">
              {avgRating !== null ? "★ " + avgRating.toFixed(1) + " avg rating" : "No ratings yet"}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
