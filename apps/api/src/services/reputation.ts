import { Router } from "express";
import { z } from "zod";
import type { ReputationDimension } from "@arth-social/shared";
import { db } from "../db/store.js";
import { chain } from "../chain/index.js";
import { ok, fail } from "../lib/respond.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";

/**
 * Reputation service — a dynamic reputation graph merging on-chain attestations
 * with off-chain behavioral signals into an expertise-weighted, programmable
 * score that powers ranking, rewards and governance weight.
 */
export const reputationRouter = Router();

const WEIGHTS: Record<ReputationDimension, number> = {
  creation: 0.3,
  curation: 0.25,
  governance: 0.2,
  reliability: 0.25,
};

function recompute(did: string) {
  const r = db.reputation.get(did);
  if (!r) return;
  r.aggregate = Math.round(
    (Object.keys(WEIGHTS) as ReputationDimension[]).reduce(
      (sum, k) => sum + r.dimensions[k] * WEIGHTS[k],
      0,
    ),
  );
  r.updatedAt = new Date().toISOString();
}

reputationRouter.get("/:did", (req, res) => {
  const r = db.reputation.get(req.params.did);
  if (!r) return fail(res, "not_found", "No reputation for DID", 404);
  ok(res, r);
});

/** Global leaderboard by aggregate reputation. */
reputationRouter.get("/", (_req, res) => {
  const all = [...db.reputation.values()].sort((a, b) => b.aggregate - a.aggregate);
  ok(res, all);
});

/**
 * Ingest an off-chain behavioral signal which nudges a reputation dimension and
 * commits an attestation on-chain. Signals are bounded to prevent gaming.
 */
reputationRouter.post("/signal", requireAuth, (req: AuthedRequest, res) => {
  const schema = z.object({
    subject: z.string(),
    dimension: z.enum(["creation", "curation", "governance", "reliability"]),
    delta: z.number().min(-50).max(50),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "invalid signal");
  const { subject, dimension, delta } = parsed.data;
  const r = db.reputation.get(subject);
  if (!r) return fail(res, "not_found", "Unknown subject", 404);
  r.dimensions[dimension] = Math.max(0, Math.min(1000, r.dimensions[dimension] + delta));
  recompute(subject);
  const receipt = chain.reputation.attest(subject, dimension, r.dimensions[dimension]);
  ok(res, { reputation: r, receipt });
});

/** Voting weight for a dimension = that dimension's score (expertise-weighted). */
reputationRouter.get("/:did/weight/:dimension", (req, res) => {
  const r = db.reputation.get(req.params.did);
  const dim = req.params.dimension as ReputationDimension;
  if (!r || !(dim in r.dimensions)) return fail(res, "not_found", "n/a", 404);
  ok(res, { dimension: dim, weight: r.dimensions[dim] });
});
