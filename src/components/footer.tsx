import Link from "next/link";
import { Hexagon } from "lucide-react";

const groups = [
  {
    title: "Platform",
    links: [
      { href: "/marketplace", label: "Job Marketplace" },
      { href: "/universities", label: "University Profiles" },
      { href: "/culture", label: "Culture Reviews" },
      { href: "/analytics", label: "Research Analytics" },
    ],
  },
  {
    title: "For Members",
    links: [
      { href: "/dashboard/candidate", label: "Candidate Dashboard" },
      { href: "/dashboard/employer", label: "Employer Dashboard" },
      { href: "/career-coach", label: "AI Career Coach" },
      { href: "/credentials", label: "Credential Wallet" },
    ],
  },
  {
    title: "Network",
    links: [
      { href: "/community", label: "Community Forum" },
      { href: "/governance", label: "Governance (DAO)" },
      { href: "/pricing", label: "Pricing" },
      { href: "/marketplace", label: "Post a Job" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-20 border-t bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.5fr_repeat(3,1fr)]">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg gradient-gold">
                <Hexagon className="h-5 w-5 text-[#1a1505]" />
              </span>
              <span className="font-display text-lg font-bold">
                ArthHire <span className="text-gold">AI</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              The trusted decentralized talent network for the future of computing academia.
            </p>
          </div>
          {groups.map((g) => (
            <div key={g.title}>
              <h4 className="text-sm font-semibold">{g.title}</h4>
              <ul className="mt-4 space-y-2">
                {g.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-sm text-muted-foreground hover:text-foreground">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t pt-6 text-sm text-muted-foreground sm:flex-row">
          <span>© {new Date().getFullYear()} ArthHire AI. Built for Computing Academia.</span>
          <span className="text-xs">Polygon · Ethereum · Hyperledger Fabric · Pinecone · LLM Agents</span>
        </div>
      </div>
    </footer>
  );
}
