import { notFound } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  Banknote,
  Plane,
  CalendarClock,
  Users,
  CheckCircle2,
  Building2,
  ArrowLeft,
  Gift,
} from "lucide-react";
import { getJob, jobs } from "@/lib/data/jobs";
import { getOrganization } from "@/lib/data/organizations";
import { demoCandidate } from "@/lib/data/candidate";
import { scoreJobForCandidate } from "@/lib/matching";
import { Badge, Button, Card, StatBar } from "@/components/ui";
import { formatUsd, timeAgo, daysUntil } from "@/lib/utils";

export function generateStaticParams() {
  return jobs.map((j) => ({ id: j.id }));
}

export default function JobDetailPage({ params }: { params: { id: string } }) {
  const job = getJob(params.id);
  if (!job) notFound();
  const org = getOrganization(job.orgId);
  const match = scoreJobForCandidate(demoCandidate, job);
  const days = daysUntil(job.deadline);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/marketplace" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to marketplace
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">{job.track}</Badge>
            {job.visaSponsorship && (
              <Badge variant="success">
                <Plane className="h-3 w-3" /> Visa Sponsorship
              </Badge>
            )}
            <Badge variant="muted">{job.remote}</Badge>
            {job.featured && <Badge variant="gold">Featured</Badge>}
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{job.title}</h1>
          <Link href={`/universities/${job.orgId}`} className="mt-2 inline-flex items-center gap-2 text-lg text-muted-foreground hover:text-foreground">
            <Building2 className="h-4 w-4" /> {job.orgName}
          </Link>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Meta icon={MapPin} label="Location" value={job.city} />
            <Meta icon={Banknote} label="Salary" value={`${formatUsd(job.salaryMin, { compact: true })}–${formatUsd(job.salaryMax, { compact: true })}`} />
            <Meta icon={Users} label="Applicants" value={String(job.applicants)} />
            <Meta icon={CalendarClock} label="Deadline" value={days > 0 ? `${days} days` : "Closed"} />
          </div>

          <Card className="mt-8 p-6">
            <h2 className="font-display text-xl font-semibold">About the role</h2>
            <p className="mt-3 text-muted-foreground">{job.summary}</p>

            <h3 className="mt-6 font-semibold">Responsibilities</h3>
            <ul className="mt-3 space-y-2">
              {job.responsibilities.map((r) => (
                <li key={r} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {r}
                </li>
              ))}
            </ul>

            <h3 className="mt-6 font-semibold">Requirements</h3>
            <ul className="mt-3 space-y-2">
              {job.requirements.map((r) => (
                <li key={r} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {r}
                </li>
              ))}
            </ul>

            {job.startupPackage > 0 && (
              <div className="mt-6 flex items-center gap-3 rounded-lg border border-gold/30 bg-gold/5 p-4">
                <Gift className="h-5 w-5 text-gold" />
                <div>
                  <div className="text-sm font-medium">Startup package</div>
                  <div className="text-sm text-muted-foreground">
                    Up to {formatUsd(job.startupPackage, { compact: true })} including lab setup & compute allocation
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-1.5">
              {job.disciplines.map((d) => (
                <Badge key={d} variant="outline">
                  {d}
                </Badge>
              ))}
              {job.tags.map((t) => (
                <Badge key={t} variant="muted">
                  {t}
                </Badge>
              ))}
            </div>
            <p className="mt-6 text-xs text-muted-foreground">Posted {timeAgo(job.postedAt)}</p>
          </Card>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <Card className="p-6">
            <h3 className="font-display text-lg font-semibold">Your AI Match</h3>
            <div className="mt-4 flex items-center gap-4">
              <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full border-4 border-gold/30">
                <span className="text-2xl font-bold text-gold">{match.overall}</span>
                <span className="text-[9px] uppercase text-muted-foreground">overall</span>
              </div>
              <div className="flex-1 space-y-2">
                <StatBar label="Research" value={match.research} />
                <StatBar label="Teaching" value={match.teaching} />
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <StatBar label="Funding Potential" value={match.funding} />
              <StatBar label="Collaboration" value={match.collaboration} />
            </div>
            <div className="mt-4 rounded-lg bg-muted/50 p-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Why you match</div>
              <ul className="mt-2 space-y-1.5">
                {match.rationale.map((r) => (
                  <li key={r} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-gold" /> {r}
                  </li>
                ))}
              </ul>
            </div>
            <Button variant="gold" className="mt-5 w-full">
              Apply with Verified Profile
            </Button>
            <Button variant="outline" className="mt-2 w-full">
              Save to Pipeline
            </Button>
          </Card>

          {org && (
            <Card className="p-6">
              <h3 className="font-display text-lg font-semibold">About the institution</h3>
              <p className="mt-2 text-sm text-muted-foreground">{org.about}</p>
              <div className="mt-4 space-y-2">
                <StatBar label="Culture Health" value={org.cultureScore} />
                <StatBar label="Faculty Satisfaction" value={org.satisfactionIndex} />
                <StatBar label="Org Trust Score" value={org.trustScore} />
              </div>
              <Button href={`/universities/${org.id}`} variant="outline" className="mt-5 w-full">
                View full profile
              </Button>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}

function Meta({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <Icon className="h-4 w-4 text-gold" />
      <div className="mt-2 text-xs text-muted-foreground">{label}</div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}
