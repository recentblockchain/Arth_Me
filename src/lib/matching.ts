// ============================================================
// ArthHire AI — Faculty Matching Engine
// A transparent, deterministic scoring model that emulates the
// ML matching service. In production this is backed by a vector
// store (Pinecone) + LLM re-ranking; here it is fully explainable
// so the UI can show *why* a candidate matched.
// ============================================================

import type { CandidateProfile, Job, MatchScore } from "./types";

function overlap<T>(a: T[], b: T[]): number {
  if (!a.length || !b.length) return 0;
  const set = new Set(b);
  const hits = a.filter((x) => set.has(x)).length;
  return hits / Math.max(a.length, b.length);
}

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function scoreJobForCandidate(candidate: CandidateProfile, job: Job): MatchScore {
  const rationale: string[] = [];

  // --- Research alignment: interest overlap + citation strength ---
  const interestMatch = overlap(candidate.researchInterests, job.disciplines);
  const citationStrength = Math.min(1, candidate.metrics.citations / 12000);
  const research = clamp(interestMatch * 70 + citationStrength * 30);
  if (interestMatch > 0.5) rationale.push(`Strong research-interest overlap with ${job.disciplines[0]}.`);
  if (candidate.metrics.hIndex >= 25) rationale.push(`High citation impact (h-index ${candidate.metrics.hIndex}).`);

  // --- Teaching fit: weighted by track ---
  const teachingHeavy = job.track === "Teaching Faculty" || job.track === "Tenure-Track Faculty";
  const teaching = clamp(
    Math.min(1, candidate.metrics.teachingYears / 12) * (teachingHeavy ? 80 : 50) +
      (interestMatch * 20)
  );
  if (teachingHeavy && candidate.metrics.teachingYears >= 5)
    rationale.push(`${candidate.metrics.teachingYears} yrs teaching experience fit a teaching-forward role.`);

  // --- Funding potential: grants history vs. startup package ---
  const funding = clamp(
    Math.min(1, candidate.metrics.grantsUsd / 8) * 75 +
      (candidate.metrics.industryYears > 0 ? 25 : interestMatch * 25)
  );
  if (candidate.metrics.grantsUsd >= 2)
    rationale.push(`$${candidate.metrics.grantsUsd}M secured grants signals funding potential.`);

  // --- Collaboration potential: discipline breadth + community rep ---
  const collaboration = clamp(
    interestMatch * 50 + (candidate.reputation.community / 100) * 30 +
      (candidate.metrics.industryYears > 0 ? 20 : 10)
  );

  // --- Overall weighted blend ---
  const overall = clamp(research * 0.4 + teaching * 0.2 + funding * 0.2 + collaboration * 0.2);

  if (job.visaSponsorship) rationale.push("Visa sponsorship available — removes relocation friction.");
  if (rationale.length === 0) rationale.push("Baseline alignment with role discipline and seniority.");

  return { jobId: job.id, overall, research, teaching, funding, collaboration, rationale };
}

export function rankJobsForCandidate(candidate: CandidateProfile, jobs: Job[]): MatchScore[] {
  return jobs
    .map((j) => scoreJobForCandidate(candidate, j))
    .sort((a, b) => b.overall - a.overall);
}
