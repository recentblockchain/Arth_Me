"use client";
import { useEffect, useState } from "react";
import type { Identity, ReputationScore } from "@arth-social/sdk";
import { arth } from "@/lib/arth";

export function RightRail() {
  const [board, setBoard] = useState<(ReputationScore & { id?: Identity })[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});

  useEffect(() => {
    (async () => {
      try {
        const [scores, identities] = await Promise.all([
          arth.reputation.leaderboard(),
          arth.identity.list(),
        ]);
        setBoard(scores);
        setNames(Object.fromEntries(identities.map((i) => [i.did, i.handle])));
      } catch {
        /* ignore */
      }
    })();
  }, []);

  return (
    <aside className="space-y-4">
      <div className="card p-4">
        <h3 className="text-sm font-semibold text-white">Reputation leaderboard</h3>
        <p className="text-xs text-arth-mute">Expertise-weighted, on + off-chain</p>
        <ul className="mt-3 space-y-2">
          {board.map((r, i) => (
            <li key={r.did} className="flex items-center justify-between text-sm">
              <span className="text-arth-mute">
                <span className="mr-2 text-arth-mute/60">{i + 1}</span>@
                {names[r.did] ?? r.did.slice(-6)}
              </span>
              <span className="font-semibold text-arth-teal">{r.aggregate}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="card p-4">
        <h3 className="text-sm font-semibold text-white">Why Arth_Social</h3>
        <ul className="mt-3 space-y-2 text-xs text-arth-mute">
          <li>• Content on IPFS + Arweave — no centralized indexer.</li>
          <li>• Your AI agent runs at the edge for privacy.</li>
          <li>• Open algorithm marketplace — pick your feed.</li>
          <li>• Invest in creators via equity pools.</li>
          <li>• Governance with policy simulation before execution.</li>
        </ul>
      </div>
    </aside>
  );
}
