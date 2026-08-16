"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Overview", code: "01" },
  { href: "/bookings", label: "Bookings", code: "02" },
  { href: "/guides", label: "Guides", code: "03" },
  { href: "/finance", label: "Finance", code: "04" },
  { href: "/issues", label: "Issues", code: "05" },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <Image
        src="/brand/jom-icon-white.png"
        alt=""
        width={22}
        height={22}
        className="h-5.5 w-5.5"
        priority
        aria-hidden
      />
      <span className="font-stamp text-xs uppercase tracking-[0.28em] text-milk/90">
        K · IPOH · CHI
      </span>
    </span>
  );
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <>
      {NAV.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={[
              "flex items-center gap-3 rounded-lg px-3 py-2.5 font-body text-sm transition-colors",
              active
                ? "bg-milk/10 text-milk"
                : "text-milk/55 hover:bg-milk/5 hover:text-milk/85",
            ].join(" ")}
          >
            <span
              className={[
                "font-stamp text-[10px] tracking-wider",
                active ? "text-caramel" : "text-milk/30",
              ].join(" ")}
            >
              {item.code}
            </span>
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // close the mobile drawer automatically whenever the route changes
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      {/* desktop rail */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-ink text-milk md:flex">
        <div className="px-6 py-7">
          <Wordmark />
          <span className="mt-1 block font-stamp text-[10px] uppercase tracking-[0.2em] text-caramel">
            Back of house
          </span>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 px-3">
          <NavLinks pathname={pathname} />
        </nav>

        <div className="border-t border-milk/10 px-6 py-5">
          <p className="font-stamp text-[10px] uppercase tracking-wide text-milk/35">
            Refresh to see new orders
          </p>
        </div>
      </aside>

      {/* mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between bg-ink px-4 py-3.5 text-milk md:hidden">
        <Wordmark />
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-milk/20"
        >
          <span className="sr-only">Menu</span>
          {open ? (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
              <path d="M2 2l14 14M16 2L2 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
              <path d="M2 4.5h14M2 9h14M2 13.5h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </header>

      {/* mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-30 md:hidden">
          <button
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink/60"
          />
          <nav className="absolute inset-x-0 top-14.25 flex flex-col gap-0.5 bg-ink px-3 pb-4 pt-2 text-milk">
            <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} />
          </nav>
        </div>
      )}
    </>
  );
}
