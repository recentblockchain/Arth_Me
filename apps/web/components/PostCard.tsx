"use client";
import Image from "next/image";
import { useState } from "react";
import type { FeedItem } from "@arth-social/sdk";
import { arth, currentDid } from "@/lib/arth";

export function PostCard({ item }: { item: FeedItem }) {
  const [metrics, setMetrics] = useState(item.post.metrics);
  const [streaming, setStreaming] = useState(false);
  const signedIn = !!currentDid();

  async function engage(kind: "like" | "repost" | "comment") {
    if (!signedIn) return;
    try {
      const m = await arth.content.engage(item.post.id, kind);
      setMetrics(m as typeof metrics);
    } catch {
      /* ignore */
    }
  }

  async function tipStream() {
    if (!signedIn) return;
    try {
      await arth.monetization.openStream(item.author.did, "1000000000000000", "tip");
      setStreaming(true);
    } catch {
      /* ignore */
    }
  }

  return (
    <article className="card p-4">
      <div className="flex items-center gap-3">
        {item.author.avatarUrl && (
          <Image
            src={item.author.avatarUrl}
            alt={item.author.handle}
            width={40}
            height={40}
            className="rounded-full bg-arth-edge"
            unoptimized
          />
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {item.author.displayName}{" "}
            <span className="font-normal text-arth-mute">@{item.author.handle}</span>
          </p>
          <p className="text-xs text-arth-mute">
            via {item.algorithm.replace("algo_", "")} · score {item.rankScore}
          </p>
        </div>
        {item.aiAnnotation && (
          <span className="ml-auto chip border-amber-500/40 text-amber-300">
            {item.aiAnnotation}
          </span>
        )}
      </div>

      <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-arth-mute">
        {item.post.body}
      </p>

      {item.post.cid && (
        <p className="mt-2 truncate text-[11px] text-arth-mute/70">
          ipfs://{item.post.cid}
          {item.post.arweaveTx && " · archived ✓"}
        </p>
      )}

      <div className="mt-3 flex items-center gap-1 text-sm text-arth-mute">
        <button onClick={() => engage("like")} className="btn-ghost !px-3 !py-1.5">
          ♥ {metrics.likes}
        </button>
        <button onClick={() => engage("repost")} className="btn-ghost !px-3 !py-1.5">
          ⟲ {metrics.reposts}
        </button>
        <button onClick={() => engage("comment")} className="btn-ghost !px-3 !py-1.5">
          💬 {metrics.comments}
        </button>
        <button
          onClick={tipStream}
          className={`ml-auto btn-ghost !px-3 !py-1.5 ${streaming ? "text-arth-teal" : ""}`}
        >
          {streaming ? "⚡ streaming" : "⚡ stream tip"}
        </button>
      </div>
    </article>
  );
}
