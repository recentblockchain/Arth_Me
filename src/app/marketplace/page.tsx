"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { jobs } from "@/lib/data/jobs";
import { demoCandidate } from "@/lib/data/candidate";
import { scoreJobForCandidate } from "@/lib/matching";
import type { Discipline, FacultyTrack } from "@/lib/types";
import { JobCard } from "@/components/job-card";
import { Badge, Button, Card } from "@/components/ui";
import { cn } from "@/lib/utils";

const tracks: FacultyTrack[] = [
  "Tenure-Track Faculty",
  "Tenured Faculty",
  "Research Faculty",
  "Teaching Faculty",
  "Postdoctoral Researcher",
  "Research Scientist",
  "Department Chair",
];

const disciplineFilters: Discipline[] = [
  "Artificial Intelligence",
  "Cybersecurity",
  "Software Engineering",
  "Blockchain",
  "Quantum Computing",
  "Data Science",
  "Cloud Computing",
  "Information Systems",
  "Human-Centered Computing",
  "Digital Health Informatics",
];

const countries = ["United States", "Switzerland", "Singapore", "United Kingdom", "India"];
const remoteOptions = ["On-site", "Hybrid", "Remote"] as const;

export default function MarketplacePage() {
  const [query, setQuery] = useState("");
  const [track, setTrack] = useState<string | null>(null);
  const [discipline, setDiscipline] = useState<string | null>(null);
  const [country, setCountry] = useState<string | null>(null);
  const [remote, setRemote] = useState<string | null>(null);
  const [minSalary, setMinSalary] = useState(0);
  const [visaOnly, setVisaOnly] = useState(false);
  const [aiSort, setAiSort] = useState(true);
  const [showFilters, setShowFilters] = useState(true);

  const results = useMemo(() => {
    let list = jobs.filter((j) => {
      if (query && !`${j.title} ${j.orgName} ${j.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase()))
        return false;
      if (track && j.track !== track) return false;
      if (discipline && !j.disciplines.includes(discipline as Discipline)) return false;
      if (country && j.country !== country) return false;
      if (remote && j.remote !== remote) return false;
      if (visaOnly && !j.visaSponsorship) return false;
      if (j.salaryMax < minSalary) return false;
      return true;
    });

    const scored = list.map((j) => ({ job: j, match: scoreJobForCandidate(demoCandidate, j) }));
    if (aiSort) scored.sort((a, b) => b.match.overall - a.match.overall);
    return scored;
  }, [query, track, discipline, country, remote, minSalary, visaOnly, aiSort]);

  const reset = () => {
    setTrack(null);
    setDiscipline(null);
    setCountry(null);
    setRemote(null);
    setMinSalary(0);
    setVisaOnly(false);
    setQuery("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Faculty Job Marketplace</h1>
          <p className="mt-2 text-muted-foreground">
            AI-ranked opportunities personalized to{" "}
            <span className="font-medium text-foreground">{demoCandidate.name}</span>.
          </p>
        </div>
        <button
          onClick={() => setAiSort((v) => !v)}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
            aiSort ? "border-gold/40 bg-gold/10 text-gold" : "text-muted-foreground"
          )}
        >
          <Sparkles className="h-4 w-4" /> AI Match Ranking {aiSort ? "On" : "Off"}
        </button>
      </div>

      {/* Search */}
      <div className="mt-6 flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles, institutions, research areas…"
            className="h-11 w-full rounded-lg border bg-card pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <Button variant="outline" size="lg" onClick={() => setShowFilters((v) => !v)} className="lg:hidden">
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </Button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Filters */}
        <aside className={cn("space-y-5", !showFilters && "hidden lg:block")}>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Filters</h3>
              <button onClick={reset} className="text-xs text-gold hover:underline">
                Reset
              </button>
            </div>

            <FilterGroup label="Faculty Track">
              {tracks.map((t) => (
                <Chip key={t} active={track === t} onClick={() => setTrack(track === t ? null : t)}>
                  {t.replace(" Faculty", "")}
                </Chip>
              ))}
            </FilterGroup>

            <FilterGroup label="Discipline">
              {disciplineFilters.map((d) => (
                <Chip key={d} active={discipline === d} onClick={() => setDiscipline(discipline === d ? null : d)}>
                  {d}
                </Chip>
              ))}
            </FilterGroup>

            <FilterGroup label="Country">
              {countries.map((c) => (
                <Chip key={c} active={country === c} onClick={() => setCountry(country === c ? null : c)}>
                  {c}
                </Chip>
              ))}
            </FilterGroup>

            <FilterGroup label="Work Mode">
              {remoteOptions.map((r) => (
                <Chip key={r} active={remote === r} onClick={() => setRemote(remote === r ? null : r)}>
                  {r}
                </Chip>
              ))}
            </FilterGroup>

            <div className="mt-5">
              <label className="text-sm font-medium">Min. salary: ${(minSalary / 1000).toFixed(0)}K</label>
              <input
                type="range"
                min={0}
                max={250000}
                step={10000}
                value={minSalary}
                onChange={(e) => setMinSalary(Number(e.target.value))}
                className="mt-2 w-full accent-gold"
              />
            </div>

            <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={visaOnly}
                onChange={(e) => setVisaOnly(e.target.checked)}
                className="h-4 w-4 accent-gold"
              />
              Visa sponsorship only
            </label>
          </Card>
        </aside>

        {/* Results */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              {results.length} role{results.length !== 1 && "s"} found
            </span>
            {aiSort && <Badge variant="gold">Sorted by AI match score</Badge>}
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {results.map(({ job, match }) => (
              <JobCard key={job.id} job={job} match={aiSort ? match : undefined} />
            ))}
          </div>
          {results.length === 0 && (
            <Card className="p-12 text-center text-muted-foreground">
              No roles match your filters. Try resetting.
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</h4>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-2.5 py-1 text-xs transition-colors",
        active ? "border-gold/50 bg-gold/15 text-gold" : "text-muted-foreground hover:bg-muted"
      )}
    >
      {children}
    </button>
  );
}
