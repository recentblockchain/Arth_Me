import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BookOpen, Banknote, Quote, Users2, TrendingUp } from "lucide-react";
import { organizations, getOrganization } from "@/lib/data/organizations";
import { jobs } from "@/lib/data/jobs";
import { getReviewsForOrg } from "@/lib/data/reviews";
import { Badge, Card, StatBar } from "@/components/ui";
import { JobCard } from "@/components/job-card";
import { TrendArea, BarsChart } from "@/components/charts";
import { formatNumber } from "@/lib/utils";

export function generateStaticParams() {
  return organizations.map((o) => ({ id: o.id }));
}

export default function UniversityPage({ params }: { params: { id: string } }) {
  const org = getOrganization(params.id);
  if (!org) notFound();
  const openRoles = jobs.filter((j) => j.orgId === org.id);
  const orgReviews = getReviewsForOrg(org.id);

  const pubTrend = [2020, 2021, 2022, 2023, 2024, 2025].map((year, i) => ({
    year: String(year),
    value: Math.round((org.research.publications / 9) * (0.7 + i * 0.12)),
  }));
  const grantTrend = [2020, 2021, 2022, 2023, 2024, 2025].map((year, i) => ({
    year: String(year),
    value: Math.round((org.research.grantFunding / 6) * (0.8 + i * 0.1)),
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/universities" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> All institutions
      </Link>

      {/* Header */}
      <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center">
        <span
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl font-display text-3xl font-bold text-white"
          style={{ backgroundColor: org.logoColor }}
        >
          {org.name.charAt(0)}
        </span>
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">{org.name}</h1>
          <p className="mt-1 text-muted-foreground">
            {org.type} · {org.city}, {org.country} · Founded {org.founded} · #{org.ranking} ranked
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {org.disciplines.map((d) => (
              <Badge key={d} variant="outline">
                {d}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-6 max-w-3xl text-muted-foreground">{org.about}</p>

      {/* Culture scores */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ScoreCard label="Culture Health" value={org.cultureScore} />
        <ScoreCard label="Faculty Satisfaction" value={org.satisfactionIndex} />
        <ScoreCard label="Retention Risk" value={org.retentionRisk} invert />
        <ScoreCard label="Org Trust" value={org.trustScore} />
      </div>

      {/* Research analytics */}
      <h2 className="mt-12 font-display text-2xl font-bold">Research Ecosystem Analytics</h2>
      <div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard icon={BookOpen} label="Publications" value={formatNumber(org.research.publications)} />
        <KpiCard icon={Quote} label="Citations" value={formatNumber(org.research.citations)} />
        <KpiCard icon={Banknote} label="Grant Funding" value={`$${org.research.grantFunding}M`} />
        <KpiCard icon={Users2} label="Median h-index" value={String(org.research.hIndexMedian)} />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <TrendingUp className="h-4 w-4 text-gold" /> Publication output (per year)
          </div>
          <div className="mt-4">
            <TrendArea data={pubTrend} />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Banknote className="h-4 w-4 text-gold" /> Grant funding ($M per year)
          </div>
          <div className="mt-4">
            <BarsChart data={grantTrend} />
          </div>
        </Card>
      </div>

      {/* Open roles */}
      {openRoles.length > 0 && (
        <>
          <h2 className="mt-12 font-display text-2xl font-bold">Open Roles ({openRoles.length})</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {openRoles.map((j) => (
              <JobCard key={j.id} job={j} />
            ))}
          </div>
        </>
      )}

      {/* Reviews */}
      {orgReviews.length > 0 && (
        <>
          <h2 className="mt-12 font-display text-2xl font-bold">Culture Reviews</h2>
          <div className="mt-5 space-y-4">
            {orgReviews.map((r) => (
              <Card key={r.id} className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-gold">{"★".repeat(r.rating)}</span>
                    <span className="font-semibold">{r.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {r.verifiedFaculty && <Badge variant="success">Verified Faculty</Badge>}
                    <Badge variant="muted">{r.status}</Badge>
                  </div>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {r.role} · {r.date}
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <div className="text-xs font-semibold text-emerald-500">Pros</div>
                    <p className="mt-1 text-sm text-muted-foreground">{r.pros}</p>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-rose-500">Cons</div>
                    <p className="mt-1 text-sm text-muted-foreground">{r.cons}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ScoreCard({ label, value, invert }: { label: string; value: number; invert?: boolean }) {
  return (
    <Card className="p-5">
      <StatBar label={label} value={value} />
      {invert && <p className="mt-2 text-xs text-muted-foreground">Lower is better</p>}
    </Card>
  );
}

function KpiCard({ icon: Icon, label, value }: { icon: typeof BookOpen; label: string; value: string }) {
  return (
    <Card className="p-5">
      <Icon className="h-5 w-5 text-gold" />
      <div className="mt-3 font-display text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </Card>
  );
}
