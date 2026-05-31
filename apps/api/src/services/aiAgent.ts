import { Router } from "express";
import { z } from "zod";
import { nanoid } from "nanoid";
import type { AgentDecision, AlgorithmListing } from "@arth-social/shared";
import { db } from "../db/store.js";
import { config } from "../config.js";
import { ok, fail } from "../lib/respond.js";
import { rankFeed, spamScore } from "./ranking.js";
import { requireAuth, optionalAuth, type AuthedRequest } from "../middleware/auth.js";

/**
 * AI-native content layer — each user has a personal agent that curates feeds,
 * filters spam, optimizes engagement, and negotiates monetization. Inference is
 * designed to run on-device/at the edge; this service exposes the agent's
 * decisions and the open algorithm marketplace.
 */
export const aiAgentRouter = Router();

/** The agent curates the viewer's feed using their subscribed algorithm. */
aiAgentRouter.get("/curate", optionalAuth, (req: AuthedRequest, res) => {
  const algorithm = (req.query.algorithm as string) ?? "algo_signal";
  const items = rankFeed(req.did, algorithm).slice(0, Number(req.query.limit ?? 20));
  ok(res, {
    model: config.ai.model,
    inference: "edge",
    algorithm,
    items,
  });
});

/** Spam verdict for arbitrary content (used pre-publish and for moderation). */
aiAgentRouter.post("/spam-check", (req, res) => {
  const schema = z.object({ body: z.string() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "body required");
  const score = spamScore({
    id: "tmp",
    author: "did:arth:0:0x0",
    body: parsed.data.body,
    createdAt: new Date().toISOString(),
    metrics: { likes: 0, reposts: 0, comments: 0, streamedValue: "0" },
  });
  const decision: AgentDecision = {
    kind: "spam-filter",
    subjectId: "inline",
    verdict: score >= 0.8 ? "block" : score >= 0.4 ? "demote" : "allow",
    confidence: score < 0.4 ? 1 - score : score,
    rationale:
      score >= 0.4
        ? "Matched promotional/spam heuristics."
        : "No spam signals detected.",
  };
  ok(res, decision);
});

/**
 * Agent negotiates a monetization offer on the user's behalf: it accepts when
 * the offered rate clears the user's reservation price (reputation-adjusted).
 */
aiAgentRouter.post("/negotiate", requireAuth, (req: AuthedRequest, res) => {
  const schema = z.object({
    counterparty: z.string(),
    offeredRatePerSecond: z.string().regex(/^\d+$/),
    minReservationPerSecond: z.string().regex(/^\d+$/).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "invalid offer");
  const offered = BigInt(parsed.data.offeredRatePerSecond);
  const rep = db.reputation.get(req.did!)?.aggregate ?? 100;
  // higher reputation ⇒ higher reservation price
  const reservation = parsed.data.minReservationPerSecond
    ? BigInt(parsed.data.minReservationPerSecond)
    : BigInt(Math.round(1_000_000_000_000 * (1 + rep / 1000)));
  const accept = offered >= reservation;
  const decision: AgentDecision = {
    kind: "negotiate",
    subjectId: parsed.data.counterparty,
    verdict: accept ? "accept" : "counter",
    confidence: 0.9,
    rationale: accept
      ? `Offer ${offered} ≥ reservation ${reservation}. Accepting.`
      : `Offer below reservation ${reservation}. Counter-proposing.`,
  };
  ok(res, {
    decision,
    counterRatePerSecond: accept ? offered.toString() : reservation.toString(),
  });
});

// ── Algorithm marketplace ──
aiAgentRouter.get("/algorithms", (_req, res) => {
  ok(res, [...db.algorithms.values()].sort((a, b) => b.subscribers - a.subscribers));
});

aiAgentRouter.post("/algorithms", requireAuth, (req: AuthedRequest, res) => {
  const schema = z.object({
    name: z.string().min(2),
    description: z.string().min(2),
    price: z.string().regex(/^\d+$/).default("0"),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "invalid listing");
  const listing: AlgorithmListing = {
    id: `algo_${nanoid(6)}`,
    name: parsed.data.name,
    author: req.did!,
    description: parsed.data.description,
    price: parsed.data.price,
    subscribers: 0,
    rating: 0,
  };
  db.algorithms.set(listing.id, listing);
  ok(res, listing, 201);
});

aiAgentRouter.post("/algorithms/:id/subscribe", requireAuth, (req, res) => {
  const algo = db.algorithms.get(req.params.id);
  if (!algo) return fail(res, "not_found", "Unknown algorithm", 404);
  algo.subscribers++;
  ok(res, algo);
});
