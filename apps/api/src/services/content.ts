import { Router } from "express";
import { z } from "zod";
import { nanoid } from "nanoid";
import type { Post } from "@arth-social/shared";
import { db } from "../db/store.js";
import { ipfs } from "../storage/ipfs.js";
import { arweave } from "../storage/arweave.js";
import { ok, fail } from "../lib/respond.js";
import { SseChannel } from "../lib/sse.js";
import { rankFeed, spamScore } from "./ranking.js";
import { requireAuth, optionalAuth, type AuthedRequest } from "../middleware/auth.js";

/**
 * Content service — hybrid storage. Post bodies are pinned to IPFS (hot) and can
 * be archived to Arweave (permanent). Feeds are served from an edge-style index
 * with no centralized indexer, and streamed live over SSE.
 */
export const contentRouter = Router();
export const feedChannel = new SseChannel();

/** Live feed stream (Server-Sent Events) — new posts pushed in real time. */
contentRouter.get("/feed/stream", (req, res) => {
  feedChannel.subscribe(req, res);
});

/** Ranked feed snapshot, curated by the selected marketplace algorithm. */
contentRouter.get("/feed", optionalAuth, (req: AuthedRequest, res) => {
  const algorithm = (req.query.algorithm as string) ?? "algo_signal";
  ok(res, rankFeed(req.did, algorithm));
});

contentRouter.get("/posts/:id", (req, res) => {
  const post = db.posts.get(req.params.id);
  if (!post) return fail(res, "not_found", "Unknown post", 404);
  ok(res, post);
});

/** Posts authored by a DID. */
contentRouter.get("/posts", (req, res) => {
  const author = req.query.author as string | undefined;
  let posts = [...db.posts.values()];
  if (author) posts = posts.filter((p) => p.author === author);
  posts.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  ok(res, posts);
});

/** Create a post: pin to IPFS, run the spam filter, broadcast to the feed. */
contentRouter.post("/posts", requireAuth, async (req: AuthedRequest, res) => {
  const schema = z.object({
    body: z.string().min(1).max(5000),
    mediaCids: z.array(z.string()).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "body required");

  const id = `post_${nanoid(8)}`;
  const cid = await ipfs.add(parsed.data.body);
  const post: Post = {
    id,
    author: req.did!,
    body: parsed.data.body,
    mediaCids: parsed.data.mediaCids,
    cid,
    createdAt: new Date().toISOString(),
    metrics: { likes: 0, reposts: 0, comments: 0, streamedValue: "0" },
  };

  const spam = spamScore(post);
  if (spam >= 0.8) {
    return fail(res, "spam_rejected", "AI spam filter rejected this content", 422);
  }

  db.posts.set(id, post);
  const author = db.identities.get(req.did!);
  feedChannel.emit("post", {
    post,
    author: author && {
      did: author.did,
      handle: author.handle,
      displayName: author.displayName,
      avatarUrl: author.avatarUrl,
    },
  });
  ok(res, { post, ipfsUrl: ipfs.gatewayUrl(cid), spamScore: spam }, 201);
});

/** Engagement (like / repost / comment) bumps metrics + emits a live update. */
contentRouter.post("/posts/:id/engage", requireAuth, (req: AuthedRequest, res) => {
  const schema = z.object({ kind: z.enum(["like", "repost", "comment"]) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "invalid engagement");
  const post = db.posts.get(req.params.id);
  if (!post) return fail(res, "not_found", "Unknown post", 404);
  if (parsed.data.kind === "like") post.metrics.likes++;
  if (parsed.data.kind === "repost") post.metrics.reposts++;
  if (parsed.data.kind === "comment") post.metrics.comments++;
  feedChannel.emit("metrics", { id: post.id, metrics: post.metrics });
  ok(res, post.metrics);
});

/** Archive a post permanently to Arweave. */
contentRouter.post("/posts/:id/archive", requireAuth, async (req: AuthedRequest, res) => {
  const post = db.posts.get(req.params.id);
  if (!post) return fail(res, "not_found", "Unknown post", 404);
  if (post.author !== req.did) return fail(res, "forbidden", "Not the author", 403);
  const tx = await arweave.archive(post.cid ?? post.id, post.body);
  post.arweaveTx = tx;
  ok(res, { arweaveTx: tx, url: arweave.url(tx) });
});
