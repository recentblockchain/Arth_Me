import Link from "next/link";
import { organizations } from "@/lib/data/organizations";
import { jobs } from "@/lib/data/jobs";
import { Badge, Card, SectionHeading, StatBar } from "@/components/ui";
import { formatNumber } from "@/lib/utils";

export const metadata = { title: "University Profiles — ArthHire AI" };

export default function UniversitiesPage() {
  const sorted = [...organizations].sort((a, b) => a.ranking - b.ranking);
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="Institutions"
        title="University & Lab Profiles"
        subtitle="Research output, culture intelligence, and open roles across leading computing institutions."
      />
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {sorted.map((o) => {
          const openRoles = jobs.filter((j) => j.orgId === o.id).length;
          return (
            <Link key={o.id} href={`/universities/${o.id}`}>
              <Card className="h-full p-6 transition-all hover:border-gold/40 hover:shadow-md">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-lg font-display text-lg font-bold text-white"
                    style={{ backgroundColor: o.logoColor }}
                  >
                    {o.name.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-display font-semibold">{o.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {o.city} · {o.country}
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <Badge variant="default">#{o.ranking} ranked</Badge>
                  <Badge variant="muted">{o.type}</Badge>
                  {openRoles > 0 && <Badge variant="gold">{openRoles} open</Badge>}
                </div>
                <div className="mt-4 space-y-2">
                  <StatBar label="Culture Health" value={o.cultureScore} />
                  <StatBar label="Org Trust" value={o.trustScore} />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 border-t pt-4 text-center">
                  <Metric label="Citations" value={formatNumber(o.research.citations)} />
                  <Metric label="Grants" value={`$${o.research.grantFunding}M`} />
                  <Metric label="Faculty" value={String(o.facultyCount)} />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="font-semibold text-gold">{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
    </div>
  );
}
