"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ConnectButton } from "./ConnectButton";

const NAV = [
  { href: "/", label: "Feed" },
  { href: "/discover", label: "Algorithms" },
  { href: "/monetize", label: "Monetize" },
  { href: "/governance", label: "Governance" },
];

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-40 border-b border-arth-edge/70 bg-arth-ink/70 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/logo.svg"
            alt="Arth_Social"
            width={34}
            height={34}
            className="rounded-full ring-1 ring-arth-teal/40"
            priority
            unoptimized
          />
          <span className="text-lg font-semibold tracking-tight">
            Arth<span className="gradient-text">_Social</span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 md:flex">
          {NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`rounded-lg px-3 py-1.5 text-sm transition ${
                  active
                    ? "bg-arth-edge/60 text-white"
                    : "text-arth-mute hover:text-white"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto">
          <ConnectButton />
        </div>
      </div>
    </header>
  );
}
