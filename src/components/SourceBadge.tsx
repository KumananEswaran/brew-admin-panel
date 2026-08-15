// Labels where a number actually came from — a self-reported figure and an
// independently-sourced one look identical unless something says otherwise.
export default function SourceBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-ink/15 px-2 py-0.5 font-stamp text-[9px] uppercase tracking-wider text-ink/45">
      {children}
    </span>
  );
}
