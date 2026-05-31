import { Router } from "express";
import { z } from "zod";
import { nanoid } from "nanoid";
import type { CreatorEquity, PaymentStream } from "@arth-social/shared";
import { db } from "../db/store.js";
import { chain } from "../chain/index.js";
import { ok, fail } from "../lib/respond.js";
import { SseChannel } from "../lib/sse.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";

/**
 * Monetization engine — continuous, real-time value flow rather than discrete
 * earning events: per-second streaming micropayments, reputation-weighted
 * reward distribution, and creator equity pools.
 */
export const monetizationRouter = Router();
export const streamChannel = new SseChannel();

/** Live stream of all active payment streams' accrued value. */
monetizationRouter.get("/streams/live", (req, res) => {
  streamChannel.subscribe(req, res);
});

/** Open a per-second payment stream (engagement / subscription / tip). */
monetizationRouter.post("/streams", requireAuth, (req: AuthedRequest, res) => {
  const schema = z.object({
    to: z.string(),
    ratePerSecond: z.string().regex(/^\d+$/),
    reason: z.enum(["engagement", "subscription", "tip"]).default("engagement"),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "invalid stream");
  if (!db.identities.has(parsed.data.to)) return fail(res, "not_found", "Unknown recipient", 404);

  const stream: PaymentStream = {
    id: `stream_${nanoid(8)}`,
    from: req.did!,
    to: parsed.data.to,
    ratePerSecond: parsed.data.ratePerSecond,
    startedAt: new Date().toISOString(),
    streamed: "0",
    reason: parsed.data.reason,
  };
  db.streams.set(stream.id, stream);
  const receipt = chain.streaming.open(stream.from, stream.to, stream.ratePerSecond);
  ok(res, { stream, receipt }, 201);
});

monetizationRouter.get("/streams", requireAuth, (req: AuthedRequest, res) => {
  const mine = [...db.streams.values()].filter(
    (s) => s.from === req.did || s.to === req.did,
  );
  ok(res, mine);
});

/** Stop a stream and settle. */
monetizationRouter.post("/streams/:id/stop", requireAuth, (req: AuthedRequest, res) => {
  const stream = db.streams.get(req.params.id);
  if (!stream) return fail(res, "not_found", "Unknown stream", 404);
  if (stream.from !== req.did) return fail(res, "forbidden", "Not the payer", 403);
  if (!stream.stoppedAt) stream.stoppedAt = new Date().toISOString();
  const receipt = chain.streaming.close(stream.id);
  ok(res, { stream, receipt });
});

// ── Reputation-weighted reward distribution ──
monetizationRouter.post("/rewards/distribute", requireAuth, (req, res) => {
  const schema = z.object({ poolWei: z.string().regex(/^\d+$/), recipients: z.array(z.string()) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "invalid pool");
  const { poolWei, recipients } = parsed.data;
  const weights = recipients.map((did) => db.reputation.get(did)?.aggregate ?? 0);
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  const pool = BigInt(poolWei);
  const payouts = recipients.map((did, i) => ({
    did,
    amount: ((pool * BigInt(weights[i])) / BigInt(total)).toString(),
  }));
  ok(res, { payouts });
});

// ── Creator equity pools ──
monetizationRouter.get("/equity/:creator", (req, res) => {
  const equity = db.equity.get(req.params.creator);
  if (!equity) return fail(res, "not_found", "No equity pool", 404);
  ok(res, equity);
});

/** Buy shares of a creator's equity pool (bonding-curve-style pricing). */
monetizationRouter.post("/equity/:creator/buy", requireAuth, (req: AuthedRequest, res) => {
  const schema = z.object({ shares: z.string().regex(/^\d+$/) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "invalid shares");
  const creator = req.params.creator;
  let equity = db.equity.get(creator);
  if (!equity) {
    if (!db.identities.has(creator)) return fail(res, "not_found", "Unknown creator", 404);
    equity = { creator, totalShares: "0", pricePerShare: "1000000000000000", holders: [] };
    db.equity.set(creator, equity);
  }
  const buying = BigInt(parsed.data.shares);
  const cost = buying * BigInt(equity.pricePerShare);
  equity.totalShares = (BigInt(equity.totalShares) + buying).toString();
  // simple linear bonding curve: price rises with supply
  equity.pricePerShare = (
    BigInt(equity.pricePerShare) + buying * 1_000_000_000_000n
  ).toString();
  const existing = equity.holders.find((h) => h.holder === req.did);
  if (existing) existing.shares = (BigInt(existing.shares) + buying).toString();
  else equity.holders.push({ holder: req.did!, shares: parsed.data.shares });
  const receipt = chain.equity.buy(creator, req.did!, parsed.data.shares);
  ok(res, { equity, cost: cost.toString(), receipt });
});

/**
 * Background ticker: accrues value on active streams every second and emits the
 * deltas to live subscribers (powers the real-time monetization UI).
 */
export function startStreamTicker() {
  return setInterval(() => {
    const updates: { id: string; streamed: string }[] = [];
    for (const stream of db.streams.values()) {
      if (stream.stoppedAt) continue;
      stream.streamed = (BigInt(stream.streamed) + BigInt(stream.ratePerSecond)).toString();
      updates.push({ id: stream.id, streamed: stream.streamed });
    }
    if (updates.length) streamChannel.emit("accrual", { updates });
  }, 1000);
}
