"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FeedItem } from "@arth-social/sdk";
import { arth } from "@/lib/arth";
import { Composer } from "./Composer";
import { PostCard } from "./PostCard";

const ALGORITHMS = [
  { id: "algo_signal", label: "High-Signal" },
  { id: "algo_chrono", label: "Chronological" },
  { id: "algo_discover", label: "Serendipity" },
];

export function FeedView() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [algorithm, setAlgorithm] = useState("algo_signal");
  const [live, setLive] = useState(false);
  const [loading, setLoading] = useState(true);
  const closeRef = useRef<(() => void) | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await arth.feed.list({ algorithm }));
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [algorithm]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    // live updates via SSE
    try {
      closeRef.current = arth.feed.stream((event) => {
        if (event === "post") {
          setLive(true);
          load();
        }
      });
    } catch {
      /* SSE unavailable */
    }
    return () => closeRef.current?.();
  }, [load]);

  return (
    <div className="space-y-4">
      <Composer onPosted={load} />

      <div className="flex items-center gap-2">
        <span className="text-xs text-arth-mute">Algorithm</span>
        <div className="flex gap-1">
          {ALGORITHMS.map((a) => (
            <button
              key={a.id}
              onClick={() => setAlgorithm(a.id)}
              className={`rounded-lg px-3 py-1.5 text-xs transition ${
                algorithm === a.id
                  ? "bg-arth-edge text-white"
                  : "border border-arth-edge text-arth-mute hover:text-white"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
        {live && (
          <span className="ml-auto flex items-center gap-1 text-xs text-arth-teal">
            <span className="h-2 w-2 animate-pulseflow rounded-full bg-arth-teal" /> live
          </span>
        )}
      </div>

      {loading ? (
        <div className="card p-8 text-center text-sm text-arth-mute">Curating your feed…</div>
      ) : items.length === 0 ? (
        <div className="card p-8 text-center text-sm text-arth-mute">
          No posts yet. Is the API running on :4000?
        </div>
      ) : (
        items.map((item) => <PostCard key={item.post.id} item={item} />)
      )}
    </div>
  );
}
