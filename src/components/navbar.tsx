"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X, Hexagon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui";

const links = [
  { href: "/marketplace", label: "Marketplace" },
  { href: "/universities", label: "Universities" },
  { href: "/culture", label: "Culture" },
  { href: "/analytics", label: "Analytics" },
  { href: "/community", label: "Community" },
  { href: "/governance", label: "Governance" },
  { href: "/career-coach", label: "AI Coach" },
];

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <button
      aria-label="Toggle theme"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="flex h-9 w-9 items-center justify-center rounded-lg border hover:bg-muted"
    >
      {mounted && theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg gradient-gold">
            <Hexagon className="h-5 w-5 text-[#1a1505]" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            ArthHire <span className="text-gold">AI</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                pathname.startsWith(l.href) && "text-foreground"
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button href="/dashboard/candidate" variant="outline" size="sm" className="hidden sm:inline-flex">
            Dashboard
          </Button>
          <Button href="/marketplace" variant="gold" size="sm" className="hidden sm:inline-flex">
            Get Started
          </Button>
          <button
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t bg-background lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2">
              <Button href="/dashboard/candidate" variant="outline" size="sm" className="flex-1">
                Dashboard
              </Button>
              <Button href="/dashboard/employer" variant="gold" size="sm" className="flex-1">
                For Employers
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
