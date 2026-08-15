const BOOKING_STATUS_STYLE: Record<string, string> = {
  new: "bg-caramel/15 text-caramel",
  confirmed: "bg-jade/15 text-jade",
  assigned: "bg-ink/10 text-ink",
  completed: "bg-jade text-milk",
  cancelled: "bg-signal/15 text-signal",
};

export function BookingStatusPill({ status }: { status: string }) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full px-2.5 py-1 font-stamp text-[10px] uppercase tracking-wider",
        BOOKING_STATUS_STYLE[status] ?? "bg-ink/10 text-ink",
      ].join(" ")}
    >
      {status}
    </span>
  );
}

const ISSUE_STATUS_STYLE: Record<string, string> = {
  open: "bg-signal/15 text-signal",
  acknowledged: "bg-caramel/15 text-caramel",
  resolved: "bg-jade/15 text-jade",
};

export function IssueStatusPill({ status }: { status: string }) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full px-2.5 py-1 font-stamp text-[10px] uppercase tracking-wider",
        ISSUE_STATUS_STYLE[status] ?? "bg-ink/10 text-ink",
      ].join(" ")}
    >
      {status}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  action,
}: {
  eyebrow: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 px-6 py-7 sm:px-10">
      <div>
        <span className="font-stamp text-xs uppercase tracking-[0.25em] text-caramel">
          {eyebrow}
        </span>
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </h1>
      </div>
      {action}
    </div>
  );
}

export function StatTile({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border border-ink/10 bg-milk p-5">
      <div className="font-stamp text-[10.5px] uppercase tracking-[0.14em] text-ink/45">
        {label}
      </div>
      <div className="tnum mt-2 font-display text-3xl font-bold tracking-tight">
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-ink/55">{sub}</div>}
    </div>
  );
}

export function RM(n: number) {
  return "RM " + Math.round(n).toLocaleString();
}

export function pct(n: number | null) {
  if (n === null) return "—";
  return Math.round(n * 100) + "%";
}

export function fmtDate(d: string | Date | null) {
  if (!d) return "—";
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
