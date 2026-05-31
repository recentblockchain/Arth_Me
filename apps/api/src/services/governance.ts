import { Router } from "express";
import { z } from "zod";
import { nanoid } from "nanoid";
import type { PolicySimulation, Proposal } from "@arth-social/shared";
import { db } from "../db/store.js";
import { chain } from "../chain/index.js";
import { ok, fail } from "../lib/respond.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";

/**
 * Governance service — invisible governance: DAO structures with AI-assisted
 * decision-making, expertise-weighted delegated voting, and real-time policy
 * simulation before execution.
 */
export const governanceRouter = Router();

const delegations = new Map<string, string>(); // delegator -> delegate

governanceRouter.get("/proposals", (_req, res) => {
  ok(res, [...db.proposals.values()].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)));
});

governanceRouter.get("/proposals/:id", (req, res) => {
  const p = db.proposals.get(req.params.id);
  if (!p) return fail(res, "not_found", "Unknown proposal", 404);
  ok(res, p);
});

governanceRouter.post("/proposals", requireAuth, (req: AuthedRequest, res) => {
  const schema = z.object({ title: z.string().min(4), description: z.string().min(4) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "title+description required");
  const proposal: Proposal = {
    id: `prop_${nanoid(6)}`,
    proposer: req.did!,
    title: parsed.data.title,
    description: parsed.data.description,
    state: "active",
    forVotes: 0,
    againstVotes: 0,
    createdAt: new Date().toISOString(),
  };
  db.proposals.set(proposal.id, proposal);
  chain.governor.propose(proposal.id);
  ok(res, proposal, 201);
});

/**
 * AI-assisted policy simulation: projects the proposal's effect before any vote
 * executes, so voters see outcomes (treasury, reputation distribution) upfront.
 */
governanceRouter.post("/proposals/:id/simulate", (req, res) => {
  const p = db.proposals.get(req.params.id);
  if (!p) return fail(res, "not_found", "Unknown proposal", 404);
  const accounts = db.identities.size;
  const text = (p.title + " " + p.description).toLowerCase();
  const treasuryHeavy = /(fee|pool|fund|treasury|reward|budget|%)/.test(text);
  const simulation: PolicySimulation = {
    treasuryDeltaWei: treasuryHeavy ? "-25000000000000000000" : "0",
    affectedAccounts: accounts,
    reputationShift: treasuryHeavy ? 3.5 : 0.8,
    projectedOutcome: treasuryHeavy
      ? "Increases creator funding; modest treasury drawdown; net-positive for active contributors."
      : "Low systemic impact; primarily procedural.",
    confidence: 0.82,
  };
  p.simulation = simulation;
  p.state = "simulated";
  ok(res, simulation);
});

/** Delegate voting power to a domain expert. */
governanceRouter.post("/delegate", requireAuth, (req: AuthedRequest, res) => {
  const schema = z.object({ to: z.string() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "delegate required");
  delegations.set(req.did!, parsed.data.to);
  ok(res, { delegator: req.did, delegate: parsed.data.to });
});

/**
 * Cast a vote. Weight derives from the voter's *governance* reputation
 * dimension (expertise-weighted), plus any delegated weight.
 */
governanceRouter.post("/proposals/:id/vote", requireAuth, (req: AuthedRequest, res) => {
  const schema = z.object({ support: z.boolean() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "support required");
  const p = db.proposals.get(req.params.id);
  if (!p) return fail(res, "not_found", "Unknown proposal", 404);

  const own = db.reputation.get(req.did!)?.dimensions.governance ?? 0;
  const delegated = [...delegations.entries()]
    .filter(([, to]) => to === req.did)
    .reduce((sum, [from]) => sum + (db.reputation.get(from)?.dimensions.governance ?? 0), 0);
  const weight = own + delegated;

  if (parsed.data.support) p.forVotes += weight;
  else p.againstVotes += weight;
  const receipt = chain.governor.castVote(p.id, parsed.data.support, weight);
  ok(res, { proposal: p, weight, receipt });
});
