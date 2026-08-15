"use client";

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

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-ink text-milk md:flex">
      <div className="px-6 py-7">
        <span className="flex items-center gap-2">
          <Image src="/brand/jom-icon-white.png" alt="" width={22} height={22} className="h-5.5 w-5.5" priority aria-hidden />
          <span className="font-stamp text-xs uppercase tracking-[0.28em] text-milk/90">
            K · IPOH · CHI
          </span>
        </span>
        <span className="mt-1 block font-stamp text-[10px] uppercase tracking-[0.2em] text-caramel">
          Back of house
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 px-3">
        {NAV.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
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
      </nav>

      <div className="border-t border-milk/10 px-6 py-5">
        <p className="font-stamp text-[10px] uppercase tracking-wide text-milk/35">
          Refresh to see new orders
        </p>
      </div>
    </aside>
  );
}
