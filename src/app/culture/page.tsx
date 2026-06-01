import Link from "next/link";
import { ShieldCheck, TrendingDown, HeartHandshake, Scale } from "lucide-react";
import { organizations } from "@/lib/data/organizations";
import { reviews } from "@/lib/data/reviews";
import { Badge, Card, SectionHeading, StatBar } from "@/components/ui";

export const metadata = { title: "Culture Reviews — ArthHire AI" };

export default function CulturePage() {
  const avg = (k: keyof (typeof organizations)[number]) =>
    Math.round(organizations.reduce((s, o) => s + (o[k] as number), 0) / organizations.length);

  const ranked = [...organizations].sort((a, b) => b.cultureScore - a.cultureScore);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="Culture Intelligence"
        title="Decentralized Workplace Reviews"
        subtitle="Anonymous, on-chain-verified faculty reviews. AI aggregates them into transparent culture, satisfaction, retention, and trust scores."
      />

      {/* Aggregate indices */}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <IndexCard icon={HeartHandshake} label="Culture Health Score" value={avg("cultureScore")} />
        <IndexCard icon={ShieldCheck} label="Faculty Satisfaction Index" value={avg("satisfactionIndex")} />
        <IndexCard icon={TrendingDown} label="Retention Risk Score" value={avg("retentionRisk")} invert />
        <IndexCard icon={Scale} label="Organizational Trust Score" value={avg("trustScore")} />
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Recent reviews */}
        <div>
          <h2 className="font-display text-2xl font-bold">Recent Reviews</h2>
          <div className="mt-5 space-y-4">
            {reviews.map((r) => {
              const org = organizations.find((o) => o.id === r.orgId);
              return (
                <Card key={r.id} className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-gold">{"★".repeat(r.rating)}<span className="text-muted-foreground">{"★".repeat(5 - r.rating)}</span></span>
                      <span className="font-semibold">{r.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {r.verifiedFaculty && <Badge variant="success">Verified Faculty</Badge>}
                      <Badge variant="muted">{r.status}</Badge>
                    </div>
                  </div>
                  <Link href={`/universities/${r.orgId}`} className="mt-1 inline-block text-xs text-gold hover:underline">
                    {org?.name} · {r.role}
                  </Link>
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
                  <div className="mt-4 flex flex-wrap gap-3 border-t pt-3 text-xs text-muted-foreground">
                    <span>Research support: {r.ratings.researchSupport}/5</span>
                    <span>Work-life: {r.ratings.workLife}/5</span>
                    <span>Leadership: {r.ratings.leadership}/5</span>
                    <span>Tenure clarity: {r.ratings.tenureClarity}/5</span>
                    <span className="ml-auto">{r.helpful} found helpful</span>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Leaderboard */}
        <aside>
          <Card className="p-6">
            <h3 className="font-display text-lg font-semibold">Culture Leaderboard</h3>
            <p className="mt-1 text-xs text-muted-foreground">Ranked by AI Culture Health Score</p>
            <div className="mt-4 space-y-4">
              {ranked.map((o, i) => (
                <div key={o.id}>
                  <Link href={`/universities/${o.id}`} className="flex items-center gap-2 text-sm font-medium hover:text-gold">
                    <span className="text-muted-foreground">{i + 1}.</span> {o.name}
                  </Link>
                  <div className="mt-1">
                    <StatBar label={`${o.type}`} value={o.cultureScore} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function IndexCard({
  icon: Icon,
  label,
  value,
  invert,
}: {
  icon: typeof ShieldCheck;
  label: string;
  value: number;
  invert?: boolean;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <Icon className="h-5 w-5 text-gold" />
        <span className="font-display text-3xl font-bold text-gold">{value}</span>
      </div>
      <div className="mt-2 text-sm font-medium">{label}</div>
      {invert && <div className="text-[10px] uppercase tracking-wide text-muted-foreground">Lower is better</div>}
    </Card>
  );
}
