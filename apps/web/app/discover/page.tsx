"use client";
import { useEffect, useState } from "react";
import type { AlgorithmListing } from "@arth-social/sdk";
import { arth, currentDid, fmtEth } from "@/lib/arth";

export default function DiscoverPage() {
  const [algos, setAlgos] = useState<AlgorithmListing[]>([]);
  const signedIn = typeof window !== "undefined" && !!currentDid();

  async function load() {
    try {
      setAlgos(await arth.agent.algorithms());
    } catch {
      setAlgos([]);
    }
  }
  useEffect(() => {
    load();
  }, []);

  async function subscribe(id: string) {
    const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
    try {
      await fetch(`${base}/v1/ai/algorithms/${id}/subscribe`, {
        method: "POST",
        headers: { authorization: `Bearer ${localStorage.getItem("arth_token")}` },
      });
      load();
    } catch {
      /* ignore */
    }
  }

  return (
    <section>
      <header className="mb-6">
        <h1 className="text-2xl font-bold">Algorithm marketplace</h1>
        <p className="text-arth-mute">
          Discovery is contestable. Choose the ranking algorithm that decides your
          feed — or publish your own.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {algos.map((a) => (
          <div key={a.id} className="card flex flex-col p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-white">{a.name}</h3>
              <span className="chip">★ {a.rating.toFixed(1)}</span>
            </div>
            <p className="mt-2 flex-1 text-sm text-arth-mute">{a.description}</p>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-arth-mute">
                {a.subscribers.toLocaleString()} subscribers ·{" "}
                {a.price === "0" ? "Free" : `${fmtEth(a.price)} ETH`}
              </span>
              <button
                onClick={() => subscribe(a.id)}
                disabled={!signedIn}
                className="btn-primary !py-1.5"
              >
                Subscribe
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
