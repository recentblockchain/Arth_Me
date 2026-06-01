import Link from "next/link";
import {
  Award,
  BrainCircuit,
  FileText,
  Quote,
  BookOpen,
  Banknote,
  GraduationCap,
  Briefcase,
  Wallet,
  ShieldCheck,
} from "lucide-react";
import { demoCandidate } from "@/lib/data/candidate";
import { jobs } from "@/lib/data/jobs";
import { rankJobsForCandidate } from "@/lib/matching";
import { getJob } from "@/lib/data/jobs";
import { Badge, Button, Card, StatBar } from "@/components/ui";
import { JobCard } from "@/components/job-card";
import { SkillRadar } from "@/components/charts";
import { formatNumber, shortAddr } from "@/lib/utils";

export const metadata = { title: "Candidate Dashboard — ArthHire AI" };

export default function CandidateDashboard() {
  const c = demoCandidate;
  const ranked = rankJobsForCandidate(c, jobs).slice(0, 4);
  const verified = c.credentials.filter((cr) => cr.status === "verified").length;

  const radar = [
    { metric: "Research", value: c.reputation.research },
    { metric: "Teaching", value: c.reputation.teaching },
    { metric: "Community", value: c.reputation.community },
    { metric: "Transparency", value: c.reputation.hiringTransparency },
    { metric: "Citations", value: Math.min(100, Math.round(c.metrics.hIndex * 2.5)) },
    { metric: "Funding", value: Math.min(100, Math.round(c.metrics.grantsUsd * 22)) },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <Card className="relative overflow-hidden p-6 sm:p-8">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold/10 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-full gradient-gold font-display text-2xl font-bold text-[#1a1505]">
              {c.name.split(" ").map((n) => n[0]).join("")}
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold">{c.name}</h1>
              <p className="text-sm text-muted-foreground">{c.headline}</p>
              <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                <GraduationCap className="h-3.5 w-3.5" /> {c.institution} · {c.location}
              </div>
            </div>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <Badge variant="success">
              <ShieldCheck className="h-3 w-3" /> {verified} verified credentials
            </Badge>
            <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-1.5 font-mono text-xs">
              <Wallet className="h-3.5 w-3.5 text-gold" /> {shortAddr(c.walletAddress)}
            </div>
          </div>
        </div>
      </Card>

      {/* Metrics */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Kpi icon={BookOpen} label="Publications" value={String(c.metrics.publications)} />
        <Kpi icon={Quote} label="Citations" value={formatNumber(c.metrics.citations)} />
        <Kpi icon={BrainCircuit} label="h-index" value={String(c.metrics.hIndex)} />
        <Kpi icon={Banknote} label="Grants" value={`$${c.metrics.grantsUsd}M`} />
        <Kpi icon={GraduationCap} label="Teaching" value={`${c.metrics.teachingYears}y`} />
        <Kpi icon={Briefcase} label="Industry" value={`${c.metrics.industryYears}y`} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Recommended jobs */}
        <div>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">AI-Recommended Roles</h2>
            <Button href="/marketplace" variant="outline" size="sm">
              View all
            </Button>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Personalized opportunity feed ranked by your match score.
          </p>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {ranked.map((m) => {
              const job = getJob(m.jobId)!;
              return <JobCard key={job.id} job={job} match={m} />;
            })}
          </div>
        </div>

        {/* Right rail */}
        <aside className="space-y-6">
          <Card className="p-6">
            <h3 className="font-display text-lg font-semibold">Blockchain Reputation</h3>
            <p className="text-xs text-muted-foreground">Stored on-chain as a soulbound token</p>
            <div className="mt-2">
              <SkillRadar data={radar} />
            </div>
            <div className="mt-2 space-y-2">
              <StatBar label="Research Reputation" value={c.reputation.research} />
              <StatBar label="Teaching Reputation" value={c.reputation.teaching} />
              <StatBar label="Community Contribution" value={c.reputation.community} />
              <StatBar label="Hiring Transparency" value={c.reputation.hiringTransparency} />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold">Credential Wallet</h3>
              <Link href="/credentials" className="text-xs text-gold hover:underline">
                Manage
              </Link>
            </div>
            <div className="mt-4 space-y-2">
              {c.credentials.map((cr) => (
                <div key={cr.id} className="flex items-center justify-between rounded-lg border bg-background/50 p-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{cr.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {cr.type} · {cr.chain}
                    </div>
                  </div>
                  <Badge variant={cr.status === "verified" ? "success" : "gold"}>{cr.status}</Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card className="border-gold/30 p-6">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-gold" />
              <h3 className="font-display text-lg font-semibold">Career Copilot</h3>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Get AI feedback on your CV, research statement, and salary negotiation.
            </p>
            <Button href="/career-coach" variant="gold" className="mt-4 w-full">
              <FileText className="h-4 w-4" /> Open Coach
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, value }: { icon: typeof BookOpen; label: string; value: string }) {
  return (
    <Card className="p-4">
      <Icon className="h-4 w-4 text-gold" />
      <div className="mt-2 font-display text-xl font-bold">{value}</div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
    </Card>
  );
}
