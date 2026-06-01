import Link from "next/link";
import { MapPin, Banknote, Plane, Users, Star } from "lucide-react";
import type { Job, MatchScore } from "@/lib/types";
import { formatUsd, timeAgo, daysUntil } from "@/lib/utils";
import { Badge, Card } from "./ui";

export function JobCard({ job, match }: { job: Job; match?: MatchScore }) {
  const days = daysUntil(job.deadline);
  return (
    <Card className="group relative overflow-hidden p-5 transition-all hover:border-gold/40 hover:shadow-md">
      {job.featured && (
        <span className="absolute right-0 top-0 flex items-center gap-1 rounded-bl-lg bg-gold/15 px-2 py-1 text-xs font-medium text-gold">
          <Star className="h-3 w-3 fill-gold" /> Featured
        </span>
      )}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">{job.track}</Badge>
            {job.visaSponsorship && (
              <Badge variant="success">
                <Plane className="h-3 w-3" /> Visa
              </Badge>
            )}
            <Badge variant="muted">{job.remote}</Badge>
          </div>
          <h3 className="mt-2 font-display text-lg font-semibold leading-snug">
            <Link href={`/marketplace/${job.id}`} className="hover:text-gold">
              {job.title}
            </Link>
          </h3>
          <Link href={`/universities/${job.orgId}`} className="text-sm text-muted-foreground hover:text-foreground">
            {job.orgName}
          </Link>
        </div>
        {match && (
          <div className="flex shrink-0 flex-col items-center rounded-lg border bg-muted/40 px-3 py-2">
            <span className="text-xl font-bold text-gold">{match.overall}</span>
            <span className="text-[10px] uppercase tracking-wide text-muted-foreground">Match</span>
          </div>
        )}
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{job.summary}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {job.disciplines.map((d) => (
          <Badge key={d} variant="outline">
            {d}
          </Badge>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-muted-foreground sm:grid-cols-4">
        <span className="flex items-center gap-1.5">
          <MapPin className="h-4 w-4" /> {job.city}
        </span>
        <span className="flex items-center gap-1.5">
          <Banknote className="h-4 w-4" /> {formatUsd(job.salaryMin, { compact: true })}–
          {formatUsd(job.salaryMax, { compact: true })}
        </span>
        <span className="flex items-center gap-1.5">
          <Users className="h-4 w-4" /> {job.applicants}
        </span>
        <span className="flex items-center gap-1.5">
          {days > 0 ? `${days}d left` : "Closed"}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs text-muted-foreground">
        <span>Posted {timeAgo(job.postedAt)}</span>
        <Link href={`/marketplace/${job.id}`} className="font-medium text-gold hover:underline">
          View role →
        </Link>
      </div>
    </Card>
  );
}
