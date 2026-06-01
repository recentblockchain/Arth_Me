import { NextResponse } from "next/server";
import { jobs, getJob } from "@/lib/data/jobs";
import { demoCandidate } from "@/lib/data/candidate";
import { rankJobsForCandidate } from "@/lib/matching";

export const dynamic = "force-dynamic";

// GET /api/ai/match  -> ranked job matches for the demo candidate.
// Mirrors the vector-search + re-ranking matching service.
export async function GET() {
  const ranked = rankJobsForCandidate(demoCandidate, jobs).map((m) => {
    const job = getJob(m.jobId)!;
    return {
      jobId: m.jobId,
      title: job.title,
      org: job.orgName,
      scores: {
        overall: m.overall,
        research: m.research,
        teaching: m.teaching,
        funding: m.funding,
        collaboration: m.collaboration,
      },
      rationale: m.rationale,
    };
  });

  return NextResponse.json({
    candidate: demoCandidate.name,
    engine: process.env.PINECONE_API_KEY ? "pinecone+rerank" : "arthhire-explainable-mock",
    count: ranked.length,
    matches: ranked,
  });
}
