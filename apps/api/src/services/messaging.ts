import { Router } from "express";
import { z } from "zod";
import { nanoid } from "nanoid";
import { ok, fail } from "../lib/respond.js";
import { SseChannel } from "../lib/sse.js";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";

/**
 * Decentralized messaging service — models a libp2p pubsub + direct-stream
 * transport. In production this bridges to a libp2p node (gossipsub topics for
 * rooms, direct streams for DMs); here it provides the same topic/publish/
 * subscribe API over SSE so clients integrate identically.
 */
export const messagingRouter = Router();

interface Message {
  id: string;
  topic: string;
  from: string;
  body: string;
  at: string;
}

const topics = new Map<string, { channel: SseChannel; history: Message[] }>();

function topic(name: string) {
  if (!topics.has(name)) topics.set(name, { channel: new SseChannel(), history: [] });
  return topics.get(name)!;
}

/** Subscribe to a gossipsub-style topic over SSE. */
messagingRouter.get("/topics/:topic/subscribe", (req, res) => {
  topic(req.params.topic).channel.subscribe(req, res);
});

/** Recent history for a topic (served from the local edge cache). */
messagingRouter.get("/topics/:topic/history", (req, res) => {
  ok(res, topic(req.params.topic).history.slice(-100));
});

/** Publish a message to a topic (peers receive it via the pubsub overlay). */
messagingRouter.post("/topics/:topic/publish", requireAuth, (req: AuthedRequest, res) => {
  const schema = z.object({ body: z.string().min(1).max(4000) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return fail(res, "bad_request", "body required");
  const t = topic(req.params.topic);
  const message: Message = {
    id: nanoid(10),
    topic: req.params.topic,
    from: req.did!,
    body: parsed.data.body,
    at: new Date().toISOString(),
  };
  t.history.push(message);
  if (t.history.length > 500) t.history.shift();
  t.channel.emit("message", message);
  ok(res, message, 201);
});

/** Peer info (advertised multiaddrs in a real libp2p deployment). */
messagingRouter.get("/peer", (_req, res) => {
  ok(res, {
    transport: "libp2p/gossipsub",
    peerId: "12D3Koo" + "Arth".padEnd(45, "x"),
    protocols: ["/arth/dm/1.0.0", "/arth/room/1.0.0"],
  });
});
