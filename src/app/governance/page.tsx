import { Vote, Coins, Users, Gavel, CheckCircle2, XCircle, Clock } from "lucide-react";
import { proposals } from "@/lib/data/community";
import { Badge, Button, Card, SectionHeading } from "@/components/ui";
import { formatNumber, daysUntil } from "@/lib/utils";

export const metadata = { title: "Governance — ArthHire AI" };

export default function GovernancePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="DAO Governance"
        title="Decentralized Governance Center"
        subtitle="ARTH token holders vote on platform policies, verification standards, community guidelines, and the feature roadmap."
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Coins} label="ARTH staked" value="42.8M" />
        <Stat icon={Users} label="Active voters" value="18,402" />
        <Stat icon={Vote} label="Proposals (all-time)" value="143" />
        <Stat icon={Gavel} label="Passed" value="118" />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <h2 className="font-display text-2xl font-bold">Proposals</h2>
          {proposals.map((p) => {
            const total = p.votesFor + p.votesAgainst;
            const forPct = total ? Math.round((p.votesFor / total) * 100) : 0;
            const quorumPct = Math.min(100, Math.round((total / p.quorum) * 100));
            const days = daysUntil(p.endsAt);
            return (
              <Card key={p.id} className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="default">{p.category}</Badge>
                      <StatusBadge status={p.status} />
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold">{p.title}</h3>
                  </div>
                  <span className="font-mono text-xs text-muted-foreground">{p.proposer}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{p.summary}</p>

                {p.status !== "Queued" && (
                  <div className="mt-4">
                    <div className="flex h-3 overflow-hidden rounded-full bg-muted">
                      <div className="bg-emerald-500" style={{ width: `${forPct}%` }} />
                      <div className="bg-rose-500/70" style={{ width: `${100 - forPct}%` }} />
                    </div>
                    <div className="mt-2 flex justify-between text-xs">
                      <span className="text-emerald-500">For {formatNumber(p.votesFor)} ({forPct}%)</span>
                      <span className="text-rose-500">Against {formatNumber(p.votesAgainst)}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Quorum {quorumPct}% of {formatNumber(p.quorum)}</span>
                      <span>{p.status === "Active" ? `${days}d left` : p.status}</span>
                    </div>
                  </div>
                )}

                {p.status === "Active" && (
                  <div className="mt-4 flex gap-2">
                    <Button variant="gold" size="sm" className="flex-1">
                      <CheckCircle2 className="h-4 w-4" /> Vote For
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <XCircle className="h-4 w-4" /> Vote Against
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        <aside className="space-y-6">
          <Card className="border-gold/30 p-6">
            <h3 className="font-display text-lg font-semibold">Your Voting Power</h3>
            <div className="mt-3 font-display text-3xl font-bold text-gold">12,400 ARTH</div>
            <p className="mt-1 text-xs text-muted-foreground">+ 3,200 delegated to you</p>
            <Button variant="gold" className="mt-4 w-full">
              Create Proposal
            </Button>
            <Button variant="outline" className="mt-2 w-full">
              Delegate Votes
            </Button>
          </Card>

          <Card className="p-6">
            <h3 className="font-display text-lg font-semibold">How governance works</h3>
            <ul className="mt-3 space-y-3 text-sm text-muted-foreground">
              <li className="flex gap-2">
                <span className="font-bold text-gold">1.</span> Stake ARTH to gain voting power.
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-gold">2.</span> Submit or co-sign a proposal (10K ARTH threshold).
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-gold">3.</span> 7-day vote; passes at majority + quorum.
              </li>
              <li className="flex gap-2">
                <span className="font-bold text-gold">4.</span> Timelock, then on-chain execution.
              </li>
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Vote; label: string; value: string }) {
  return (
    <Card className="p-5">
      <Icon className="h-5 w-5 text-gold" />
      <div className="mt-3 font-display text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </Card>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "Active") return <Badge variant="gold"><Clock className="h-3 w-3" /> Active</Badge>;
  if (status === "Passed") return <Badge variant="success"><CheckCircle2 className="h-3 w-3" /> Passed</Badge>;
  if (status === "Rejected") return <Badge variant="outline"><XCircle className="h-3 w-3" /> Rejected</Badge>;
  return <Badge variant="muted">Queued</Badge>;
}
