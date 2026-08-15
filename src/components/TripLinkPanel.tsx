"use client";

import { useState } from "react";

const SITE_HOST = "www.kjom.cloud";

export default function TripLinkPanel({ accessToken }: { accessToken: string }) {
  const [copied, setCopied] = useState(false);
  const url = "https://" + SITE_HOST + "/trip/" + accessToken;

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-xl border border-ink/10 bg-milk p-5">
      <div className="font-stamp text-[10.5px] uppercase tracking-[0.14em] text-ink/45">
        Trip link
      </div>
      <p className="mt-2 break-all font-mono text-xs text-ink/70">{url}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          onClick={copy}
          className="rounded-full border border-ink/15 px-3 py-1.5 font-stamp text-[10.5px] uppercase tracking-wide text-ink/70 transition-colors hover:border-ink/35 hover:text-ink"
        >
          {copied ? "Copied ✓" : "Copy link"}
        </button>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-ink/15 px-3 py-1.5 font-stamp text-[10.5px] uppercase tracking-wide text-ink/70 transition-colors hover:border-ink/35 hover:text-ink"
        >
          Open ↗
        </a>
      </div>
    </div>
  );
}
