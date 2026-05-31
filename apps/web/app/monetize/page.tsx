"use client";
import { useEffect, useRef, useState } from "react";
import type { Identity } from "@arth-social/sdk";
import { arth, currentDid, fmtEth } from "@/lib/arth";

export default function MonetizePage() {
  const [people, setPeople] = useState<Identity[]>([]);
  const [streamed, setStreamed] = useState<Record<string, string>>({});
  const [target, setTarget] = useState<string>("");
  const [rate, setRate] = useState("1000000000000000");
  const [equity, setEquity] = useState<string>("");
  const closeRef = useRef<(() => void) | null>(null);
  const signedIn = typeof window !== "undefined" && !!currentDid();

  useEffect(() => {
    arth.identity.list().then((p) => {
      setPeople(p);
      if (p[0]) setTarget(p[0].did);
    });
    try {
      closeRef.current = arth.monetization.liveStreams((event, data) => {
        if (event === "accrual") {
          const { updates } = data as { updates: { id: string; streamed: string }[] };
          setStreamed((prev) => {
            const next = { ...prev };
            for (const u of updates) next[u.id] = u.streamed;
            return next;
          });
        }
      });
    } catch {
      /* ignore */
    }
    return () => closeRef.current?.();
  }, []);

  async function openStream() {
    if (!signedIn || !target) return;
    await arth.monetization.openStream(target, rate, "subscription");
  }

  async function buyEquity() {
    if (!signedIn || !target) return;
    const r = await arth.monetization.buyEquity(target, "10");
    setEquity(`Bought 10 shares for ${fmtEth(r.cost)} ETH`);
  }

  const totalStreamed = Object.values(streamed).reduce(
    (a, b) => a + BigInt(b || "0"),
    0n,
  );

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Continuous monetization</h1>
        <p className="text-arth-mute">
          Value flows in real time — per-second streaming payments,
          reputation-weighted rewards, and creator equity pools.
        </p>
      </header>

      <div className="card p-5">
        <p className="text-sm text-arth-mute">Total value streamed (live)</p>
        <p className="mt-1 text-4xl font-bold gradient-text tabular-nums">
          {fmtEth(totalStreamed, 8)} <span className="text-base">ETH</span>
        </p>
        <p className="mt-1 text-xs text-arth-mute">
          {Object.keys(streamed).length} active stream(s) · updates every second
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h3 className="font-semibold text-white">Open a payment stream</h3>
          <label className="mt-3 block text-xs text-arth-mute">Recipient</label>
          <select
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="mt-1 w-full rounded-lg border border-arth-edge bg-arth-ink/60 px-3 py-2 text-sm"
          >
            {people.map((p) => (
              <option key={p.did} value={p.did}>
                @{p.handle} — {p.displayName}
              </option>
            ))}
          </select>
          <label className="mt-3 block text-xs text-arth-mute">Rate (wei / second)</label>
          <input
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-arth-edge bg-arth-ink/60 px-3 py-2 text-sm"
          />
          <button onClick={openStream} disabled={!signedIn} className="btn-primary mt-4 w-full">
            ⚡ Start streaming
          </button>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-white">Creator equity pool</h3>
          <p className="mt-2 text-sm text-arth-mute">
            Invest in a creator and share the upside of their growth. Shares are
            priced on a bonding curve and revenue is split pro-rata.
          </p>
          <button onClick={buyEquity} disabled={!signedIn} className="btn-ghost mt-4 w-full">
            Buy 10 shares in @{people.find((p) => p.did === target)?.handle ?? "creator"}
          </button>
          {equity && <p className="mt-3 text-sm text-arth-teal">{equity}</p>}
        </div>
      </div>

      {!signedIn && (
        <p className="text-sm text-amber-400">Connect to open streams and buy equity.</p>
      )}
    </section>
  );
}
