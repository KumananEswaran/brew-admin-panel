import Link from "next/link";
import { notFound } from "next/navigation";
import { getBookingDetail } from "@/db/queries";
import {
  PageHeader,
  BookingStatusPill,
  IssueStatusPill,
  RM,
  fmtDate,
} from "@/components/ui";
import BookingControls from "@/components/BookingControls";
import RefreshButton from "@/components/RefreshButton";
import TripLinkPanel from "@/components/TripLinkPanel";

export const dynamic = "force-dynamic";

type Profile = {
  group?: string;
  pace?: string;
  interest?: string[];
  stayTier?: string;
  room?: string;
  roomConnected?: boolean;
};

type Progress = {
  plan?: { days: { slots: string[] }[] };
  visited?: Record<string, boolean>;
  profile?: Profile;
};

const GROUP_LABEL: Record<string, string> = {
  solo: "Just one",
  couple: "A couple",
  family: "Family, with kids",
  friends: "A group of friends",
};
const PACE_LABEL: Record<string, string> = {
  gentle: "Gentle",
  balanced: "Balanced",
  full: "Full",
};
const INTEREST_LABEL: Record<string, string> = {
  heritage: "Heritage & temples",
  nature: "Nature & caves",
  food: "Food & dim sum",
  wellness: "Hot springs & calm",
  shopping: "Malls & markets",
};
const STAY_TIER_LABEL: Record<string, string> = {
  hostel: "Hostel",
  boutique: "Boutique hotel",
  luxury: "Luxury retreat",
};
const ROOM_LABEL: Record<string, string> = {
  single: "A single room",
  double: "One bed",
  twin: "Twin beds",
  shared: "Shared room",
  separate: "Separate rooms",
  together: "One room together",
  split: "Split across rooms",
  any: "No preference",
};

export default async function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getBookingDetail(Number(id));
  if (!data) notFound();

  const { booking, guide, feedback, issues, allGuides } = data;
  const progress = (booking.progress ?? {}) as Progress;
  const totalStops = progress.plan
    ? progress.plan.days.reduce((s, d) => s + d.slots.length, 0)
    : 0;
  const visitedCount = progress.visited
    ? Object.values(progress.visited).filter(Boolean).length
    : 0;

  return (
    <>
      <PageHeader
        eyebrow={"Booking #" + booking.id}
        title={booking.customerName}
        action={
          <div className="flex items-center gap-4">
            <Link
              href="/bookings"
              className="font-stamp text-xs uppercase tracking-wide text-ink/50 hover:text-ink"
            >
              ← All bookings
            </Link>
            <RefreshButton />
          </div>
        }
      />

      <div className="grid flex-1 gap-6 px-6 py-8 sm:px-10 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-6">
          <div className="rounded-xl border border-ink/10 bg-milk p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <BookingStatusPill status={booking.status} />
              <span className="font-stamp text-xs uppercase tracking-wide text-caramel">
                {booking.packageCode}
              </span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-ink/45">Email</dt>
                <dd>{booking.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink/45">Phone</dt>
                <dd>{booking.phone ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink/45">Pax</dt>
                <dd className="tnum">{booking.pax}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink/45">Tour date</dt>
                <dd className="tnum">{fmtDate(booking.tourDate)}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink/45">Nights</dt>
                <dd className="tnum">{booking.nights}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink/45">Total</dt>
                <dd className="tnum font-medium">{RM(booking.totalPrice)}</dd>
              </div>
            </dl>
          </div>

          <TripLinkPanel accessToken={booking.accessToken} />

          <div className="rounded-xl border border-ink/10 bg-milk p-5">
            <div className="font-stamp text-[10.5px] uppercase tracking-[0.14em] text-ink/45">
              Current step of their journey
            </div>
            {totalStops > 0 ? (
              <>
                <div className="mt-2 tnum font-display text-2xl font-bold tracking-tight">
                  {visitedCount} / {totalStops} stops visited
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
                  <div
                    className="h-full bg-jade"
                    style={{
                      width:
                        (totalStops ? (visitedCount / totalStops) * 100 : 0) + "%",
                    }}
                  />
                </div>
              </>
            ) : (
              <p className="mt-2 text-sm text-ink/55">
                No itinerary progress recorded yet — the customer hasn't opened their trip link.
              </p>
            )}
          </div>

          {progress.profile && (
            <div className="rounded-xl border border-ink/10 bg-milk p-5">
              <div className="font-stamp text-[10.5px] uppercase tracking-[0.14em] text-ink/45">
                What they asked for
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-xs text-ink/45">Party</dt>
                  <dd>{GROUP_LABEL[progress.profile.group ?? ""] ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink/45">Pace</dt>
                  <dd>{PACE_LABEL[progress.profile.pace ?? ""] ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink/45">Stay</dt>
                  <dd>{STAY_TIER_LABEL[progress.profile.stayTier ?? ""] ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink/45">Room</dt>
                  <dd className="font-medium text-jade">
                    {ROOM_LABEL[progress.profile.room ?? ""] ?? "—"}
                    {progress.profile.roomConnected ? " (connected preferred)" : ""}
                  </dd>
                </div>
              </dl>
              {progress.profile.interest && progress.profile.interest.length > 0 && (
                <dl className="mt-3">
                  <dt className="text-xs text-ink/45">Interested in</dt>
                  <dd className="mt-1 flex flex-wrap gap-1.5">
                    {progress.profile.interest.map((i) => (
                      <span
                        key={i}
                        className="rounded-full bg-caramel/15 px-2.5 py-1 text-xs text-caramel"
                      >
                        {INTEREST_LABEL[i] ?? i}
                      </span>
                    ))}
                  </dd>
                </dl>
              )}
            </div>
          )}

          <div className="rounded-xl border border-ink/10 bg-milk p-5">
            <div className="font-stamp text-[10.5px] uppercase tracking-[0.14em] text-ink/45">
              Feedback
            </div>
            {feedback ? (
              <div className="mt-2">
                <div className="text-caramel">{"★".repeat(feedback.rating)}{"☆".repeat(5 - feedback.rating)}</div>
                {feedback.comment && (
                  <p className="mt-2 text-sm text-ink/75">&ldquo;{feedback.comment}&rdquo;</p>
                )}
                <p className="mt-2 text-xs text-ink/40">{fmtDate(feedback.submittedAt)}</p>
              </div>
            ) : (
              <p className="mt-2 text-sm text-ink/55">No feedback submitted yet.</p>
            )}
          </div>

          <div className="rounded-xl border border-ink/10 bg-milk p-5">
            <div className="font-stamp text-[10.5px] uppercase tracking-[0.14em] text-ink/45">
              Issues on this booking
            </div>
            {issues.length === 0 ? (
              <p className="mt-2 text-sm text-ink/55">None raised.</p>
            ) : (
              <div className="mt-3 flex flex-col gap-2">
                {issues.map((iss) => (
                  <div
                    key={iss.id}
                    className="flex items-start justify-between gap-3 rounded-lg bg-milk-2/60 px-3 py-2"
                  >
                    <div>
                      <p className="text-sm">{iss.description}</p>
                      <p className="mt-1 text-xs text-ink/40">
                        {iss.raisedBy} · {fmtDate(iss.raisedAt)}
                      </p>
                    </div>
                    <IssueStatusPill status={iss.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <BookingControls
          bookingId={booking.id}
          status={booking.status}
          guideId={booking.guideId}
          guides={allGuides}
        />
      </div>
    </>
  );
}
