import Link from "next/link";
import { getIssuesFeed } from "@/db/queries";

export const dynamic = "force-dynamic";
import { PageHeader, IssueStatusPill, fmtDate } from "@/components/ui";
import RefreshButton from "@/components/RefreshButton";
import IssueActions from "@/components/IssueActions";

export default async function IssuesPage() {
  const allIssues = await getIssuesFeed();
  const open = allIssues.filter((i) => i.status !== "resolved");
  const resolved = allIssues.filter((i) => i.status === "resolved");

  return (
    <>
      <PageHeader eyebrow="05 · Issues" title="Live issues" action={<RefreshButton />} />

      <div className="flex-1 px-6 py-8 sm:px-10">
        {allIssues.length === 0 ? (
          <p className="text-sm text-ink/55">
            Nothing raised yet — this fills up the moment a customer taps
            &ldquo;Report an issue&rdquo; on their trip page.
          </p>
        ) : (
          <div className="flex flex-col gap-8">
            <div>
              <h2 className="mb-3 font-stamp text-xs uppercase tracking-[0.14em] text-signal">
                Needs attention ({open.length})
              </h2>
              <IssueList rows={open} />
            </div>
            {resolved.length > 0 && (
              <div>
                <h2 className="mb-3 font-stamp text-xs uppercase tracking-[0.14em] text-ink/40">
                  Resolved ({resolved.length})
                </h2>
                <IssueList rows={resolved} />
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function IssueList({
  rows,
}: {
  rows: Awaited<ReturnType<typeof getIssuesFeed>>;
}) {
  if (rows.length === 0)
    return <p className="text-sm text-ink/45">Nothing here.</p>;
  return (
    <div className="flex flex-col gap-3">
      {rows.map((iss) => (
        <div
          key={iss.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 bg-milk p-4"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <IssueStatusPill status={iss.status} />
              <Link
                href={"/bookings/" + iss.bookingId}
                className="text-sm font-medium hover:text-caramel"
              >
                {iss.customerName}
              </Link>
              <span className="font-stamp text-[10px] uppercase tracking-wide text-ink/40">
                {iss.packageCode}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-ink/75">{iss.description}</p>
            <p className="mt-1 text-xs text-ink/40">
              {iss.raisedBy} · {fmtDate(iss.raisedAt)}
            </p>
          </div>
          <IssueActions issueId={iss.id} status={iss.status} />
        </div>
      ))}
    </div>
  );
}
