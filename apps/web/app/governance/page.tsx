"use client";
import { useEffect, useState } from "react";
import type { PolicySimulation, Proposal } from "@arth-social/sdk";
import { arth, currentDid, fmtEth } from "@/lib/arth";

export default function GovernancePage() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [sims, setSims] = useState<Record<string, PolicySimulation>>({});
  const signedIn = typeof window !== "undefined" && !!currentDid();

  async function load() {
    try {
      setProposals(await arth.governance.proposals());
    } catch {
      setProposals([]);
    }
  }
  useEffect(() => {
    load();
  }, []);

  async function simulate(id: string) {
    const sim = (await arth.governance.simulate(id)) as PolicySimulation;
    setSims((s) => ({ ...s, [id]: sim }));
  }

  async function vote(id: string, support: boolean) {
    await arth.governance.vote(id, support);
    load();
  }

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Invisible governance</h1>
        <p className="text-arth-mute">
          DAO voting with expertise-weighted reputation and AI policy simulation —
          see the projected outcome before anything executes.
        </p>
      </header>

      <div className="space-y-4">
        {proposals.map((p) => {
          const total = p.forVotes + p.againstVotes || 1;
          const forPct = Math.round((p.forVotes / total) * 100);
          const sim = sims[p.id];
          return (
            <div key={p.id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-white">{p.title}</h3>
                  <p className="mt-1 text-sm text-arth-mute">{p.description}</p>
                </div>
                <span className="chip capitalize">{p.state}</span>
              </div>

              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-arth-edge">
                <div
                  className="h-full bg-gradient-to-r from-arth-teal to-arth-aqua"
                  style={{ width: `${forPct}%` }}
                />
              </div>
              <div className="mt-1 flex justify-between text-xs text-arth-mute">
                <span>For {p.forVotes.toLocaleString()}</span>
                <span>Against {p.againstVotes.toLocaleString()}</span>
              </div>

              {sim && (
                <div className="mt-4 rounded-xl border border-arth-edge bg-arth-ink/50 p-4 text-sm">
                  <p className="font-semibold text-arth-aqua">AI policy simulation</p>
                  <p className="mt-1 text-arth-mute">{sim.projectedOutcome}</p>
                  <ul className="mt-2 grid grid-cols-2 gap-1 text-xs text-arth-mute">
                    <li>Treasury Δ: {fmtEth(sim.treasuryDeltaWei.replace("-", ""))} ETH</li>
                    <li>Affected: {sim.affectedAccounts}</li>
                    <li>Reputation shift: {sim.reputationShift}</li>
                    <li>Confidence: {(sim.confidence * 100).toFixed(0)}%</li>
                  </ul>
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => simulate(p.id)} className="btn-ghost">
                  Simulate outcome
                </button>
                <button
                  onClick={() => vote(p.id, true)}
                  disabled={!signedIn}
                  className="btn-primary"
                >
                  Vote for
                </button>
                <button
                  onClick={() => vote(p.id, false)}
                  disabled={!signedIn}
                  className="btn-ghost"
                >
                  Vote against
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {!signedIn && (
        <p className="text-sm text-amber-400">
          Connect to vote — your weight derives from your governance reputation.
        </p>
      )}
    </section>
  );
}
