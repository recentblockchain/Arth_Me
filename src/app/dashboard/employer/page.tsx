import Link from "next/link";
import {
  Users,
  Briefcase,
  Eye,
  TrendingUp,
  Star,
  Plus,
  BarChart3,
  Sparkles,
} from "lucide-react";
import { jobs } from "@/lib/data/jobs";
import { getOrganization } from "@/lib/data/organizations";
import { Badge, Button, Card, StatBar } from "@/components/ui";
import { BarsChart, MultiLine } from "@/components/charts";
import { formatUsd, daysUntil } from "@/lib/utils";

export const metadata = { title: "Employer Dashboard — ArthHire AI" };

const ORG_ID = "mit-csail";

// Simulated ranked applicant pool for the employer's pipeline view.
const applicants = [
  { name: "Dr. Arya Menon", area: "Trustworthy AI", match: 94, hIndex: 31, stage: "Interview", verified: true },
  { name: "Dr. Wei Zhang", area: "Foundation Models", match: 91, hIndex: 28, stage: "Screening", verified: true },
  { name: "Dr. Sofia Almeida", area: "Reasoning & Planning", match: 88, hIndex: 26, stage: "Review", verified: true },
  { name: "Dr. Jamal Brooks", area: "ML Systems", match: 85, hIndex: 22, stage: "Applied", verified: false },
  { name: "Dr. Hana Suzuki", area: "Probabilistic ML", match: 83, hIndex: 24, stage: "Review", verified: true },
];

export default function EmployerDashboard() {
  const org = getOrganization(ORG_ID)!;
  const myJobs = jobs.filter((j) => j.orgId === ORG_ID);
  const totalApplicants = myJobs.reduce((s, j) => s + j.applicants, 0);

  const funnel = [
    { name: "Applied", value: totalApplicants },
    { name: "Reviewed", value: Math.round(totalApplicants * 0.42) },
    { name: "Screened", value: Math.round(totalApplicants * 0.18) },
    { name: "Interview", value: Math.round(totalApplicants * 0.07) },
    { name: "Offer", value: Math.round(totalApplicants * 0.02) },
  ];

  const pipeline = [2021, 2022, 2023, 2024, 2025, 2026].map((y, i) => ({
    year: String(y),
    Applications: 180 + i * 60 + (i % 2) * 30,
    Hires: 6 + i,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span
            className="flex h-14 w-14 items-center justify-center rounded-xl font-display text-xl font-bold text-white"
            style={{ backgroundColor: org.logoColor }}
          >
            {org.name.charAt(0)}
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold">{org.name}</h1>
            <p className="text-sm text-muted-foreground">Employer talent dashboard · {org.type}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <BarChart3 className="h-4 w-4" /> Analytics
          </Button>
          <Button variant="gold" size="sm">
            <Plus className="h-4 w-4" /> Post a Role
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={Briefcase} label="Active roles" value={String(myJobs.length)} sub="2 closing soon" />
        <Kpi icon={Users} label="Total applicants" value={String(totalApplicants)} sub="+18% vs last cycle" />
        <Kpi icon={Eye} label="Profile views" value="12.4K" sub="this month" />
        <Kpi icon={TrendingUp} label="Offer accept rate" value="78%" sub="above benchmark" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* Pipeline */}
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">AI Candidate Ranking</h2>
              <Badge variant="gold">
                <Sparkles className="h-3 w-3" /> Auto-ranked
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              For: Assistant Professor, Artificial Intelligence
            </p>
            <div className="mt-4 divide-y">
              {applicants.map((a, i) => (
                <div key={a.name} className="flex items-center gap-4 py-3">
                  <span className="w-5 text-sm font-bold text-muted-foreground">{i + 1}</span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-xs font-bold">
                    {a.name.split(" ").slice(-1)[0].slice(0, 2)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-sm font-medium">
                      {a.name}
                      {a.verified && <Star className="h-3 w-3 fill-gold text-gold" />}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {a.area} · h-index {a.hIndex}
                    </div>
                  </div>
                  <Badge variant="muted">{a.stage}</Badge>
                  <div className="flex w-12 flex-col items-center">
                    <span className="font-bold text-gold">{a.match}</span>
                    <span className="text-[9px] uppercase text-muted-foreground">match</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-xl font-bold">Recruitment Analytics</h2>
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              <div>
                <div className="text-sm font-medium text-muted-foreground">Hiring funnel (all roles)</div>
                <div className="mt-3">
                  <BarsChart data={funnel} colorful />
                </div>
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">Applications vs hires</div>
                <div className="mt-3">
                  <MultiLine
                    data={pipeline}
                    keys={[
                      { key: "Applications", color: "#c8a24a" },
                      { key: "Hires", color: "#5fa88f" },
                    ]}
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Roles + org health */}
        <aside className="space-y-6">
          <Card className="p-6">
            <h3 className="font-display text-lg font-semibold">Your Open Roles</h3>
            <div className="mt-4 space-y-3">
              {myJobs.map((j) => {
                const d = daysUntil(j.deadline);
                return (
                  <Link
                    key={j.id}
                    href={`/marketplace/${j.id}`}
                    className="block rounded-lg border bg-background/50 p-3 hover:border-gold/40"
                  >
                    <div className="text-sm font-medium">{j.title}</div>
                    <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{j.applicants} applicants</span>
                      <span>{d > 0 ? `${d}d left` : "Closed"}</span>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {formatUsd(j.salaryMin, { compact: true })}–{formatUsd(j.salaryMax, { compact: true })}
                    </div>
                  </Link>
                );
              })}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-display text-lg font-semibold">Workforce Health</h3>
            <p className="text-xs text-muted-foreground">Enterprise talent intelligence</p>
            <div className="mt-4 space-y-3">
              <StatBar label="Faculty Satisfaction" value={org.satisfactionIndex} />
              <StatBar label="Retention (inverse risk)" value={100 - org.retentionRisk} />
              <StatBar label="Diversity Index" value={74} />
              <StatBar label="Predicted Retention" value={86} />
            </div>
            <Button variant="outline" className="mt-5 w-full">
              View retention forecast
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, sub }: { icon: typeof Users; label: string; value: string; sub: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <Icon className="h-5 w-5 text-gold" />
      </div>
      <div className="mt-3 font-display text-2xl font-bold">{value}</div>
      <div className="text-sm font-medium">{label}</div>
      <div className="text-xs text-muted-foreground">{sub}</div>
    </Card>
  );
}
