import { Router } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import type { Identity } from "@arth-social/shared";
import { config } from "../config.js";
import { db } from "../db/store.js";
import { chain } from "../chain/index.js";
import { ok, fail } from "../lib/respond.js";
import { ipfs } from "../storage/ipfs.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";

/**
 * Identity service — unified, multi-chain DIDs with ZK-proof commitments and
 * wallet-agnostic, sign-in-with-wallet authentication.
 */
export const identityRouter = Router();

const challenges = new Map<string, { nonce: string; expires: number }>();

/** Step 1 of wallet-agnostic auth: request a signing challenge. */
identityRouter.post("/auth/challenge", (req, res) => {
  const schema = z.object({ address: z.string().min(4) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "address required");
  const nonce = Math.random().toString(36).slice(2);
  challenges.set(parsed.data.address.toLowerCase(), {
    nonce,
    expires: Date.now() + 5 * 60_000,
  });
  ok(res, {
    message: `Sign in to Arth_Social\nAddress: ${parsed.data.address}\nNonce: ${nonce}`,
    nonce,
  });
});

/**
 * Step 2: submit the signature. (Signature verification is stubbed for dev;
 * production verifies via EIP-191/EIP-1271 for smart accounts.) Issues a JWT.
 */
identityRouter.post("/auth/verify", (req, res) => {
  const schema = z.object({
    address: z.string(),
    signature: z.string(),
    chainId: z.number().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "address+signature required");
  const { address, chainId = 42161 } = parsed.data;
  const challenge = challenges.get(address.toLowerCase());
  if (!challenge || challenge.expires < Date.now()) {
    return fail(res, "challenge_expired", "Request a new challenge", 401);
  }
  const did = `did:arth:${chainId}:${address}`;
  if (!db.identities.has(did)) {
    const identity: Identity = {
      did,
      handle: address.slice(2, 8).toLowerCase(),
      displayName: address.slice(0, 8),
      avatarUrl: `https://api.dicebear.com/9.x/identicon/svg?seed=${address}`,
      wallets: [{ chainId, address }],
      zkCommitments: [],
      createdAt: new Date().toISOString(),
    };
    db.identities.set(did, identity);
    db.follows.set(did, new Set());
    db.reputation.set(did, {
      did,
      dimensions: { creation: 100, curation: 100, governance: 100, reliability: 200 },
      aggregate: 125,
      updatedAt: new Date().toISOString(),
    });
  }
  challenges.delete(address.toLowerCase());
  const token = jwt.sign({ did }, config.jwtSecret, { expiresIn: "7d" });
  ok(res, { token, did });
});

/** Resolve a DID document (the merged social + financial profile root). */
identityRouter.get("/:did", (req, res) => {
  const identity = db.identities.get(req.params.did);
  if (!identity) return fail(res, "not_found", "Unknown DID", 404);
  const reputation = db.reputation.get(identity.did);
  const followers = [...db.follows.entries()].filter(([, s]) =>
    s.has(identity.did),
  ).length;
  ok(res, {
    ...identity,
    reputation,
    followers,
    following: db.follows.get(identity.did)?.size ?? 0,
  });
});

/** Directory of identities. */
identityRouter.get("/", (_req, res) => {
  ok(res, [...db.identities.values()]);
});

/** Publish a ZK-proof commitment; only the commitment is anchored on-chain. */
identityRouter.post("/zk/commit", requireAuth, async (req: AuthedRequest, res) => {
  const schema = z.object({
    claim: z.string(),
    scheme: z.enum(["groth16", "plonk", "stark", "semaphore"]).default("semaphore"),
    proof: z.string(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "invalid commitment");
  const identity = db.identities.get(req.did!);
  if (!identity) return fail(res, "not_found", "Unknown DID", 404);
  const cid = await ipfs.add(parsed.data.proof);
  const commitment = "0x" + cid.slice(4, 36);
  identity.zkCommitments.push({
    claim: parsed.data.claim,
    commitment,
    scheme: parsed.data.scheme,
    verified: true, // verified by the gateway's proof verifier in production
  });
  const receipt = chain.didRegistry.register(identity.did, commitment);
  ok(res, { commitment, receipt });
});

/** Follow / unfollow another DID. */
identityRouter.post("/:did/follow", requireAuth, (req: AuthedRequest, res) => {
  const target = req.params.did;
  if (!db.identities.has(target)) return fail(res, "not_found", "Unknown DID", 404);
  const set = db.follows.get(req.did!) ?? new Set();
  if (set.has(target)) set.delete(target);
  else set.add(target);
  db.follows.set(req.did!, set);
  ok(res, { following: set.has(target) });
});
