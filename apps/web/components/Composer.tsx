"use client";
import { useState } from "react";
import { arth, currentDid } from "@/lib/arth";

export function Composer({ onPosted }: { onPosted?: () => void }) {
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [spam, setSpam] = useState<string | null>(null);
  const signedIn = !!currentDid();

  async function check(text: string) {
    setBody(text);
    if (text.length > 8) {
      try {
        const d = await arth.agent.spamCheck(text);
        setSpam(d.verdict === "allow" ? null : `Agent: ${d.verdict} (${d.rationale})`);
      } catch {
        /* ignore */
      }
    } else setSpam(null);
  }

  async function submit() {
    if (!body.trim()) return;
    setBusy(true);
    try {
      await arth.content.create(body.trim());
      setBody("");
      setSpam(null);
      onPosted?.();
    } catch (e: any) {
      setSpam(e?.message ?? "Failed to post");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card p-4">
      <textarea
        value={body}
        onChange={(e) => check(e.target.value)}
        placeholder={
          signedIn ? "Share something — it's pinned to IPFS and yours forever…" : "Connect to post…"
        }
        disabled={!signedIn || busy}
        rows={3}
        className="w-full resize-none bg-transparent text-sm text-white outline-none placeholder:text-arth-mute"
      />
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-arth-mute">
          {spam ? <span className="text-amber-400">{spam}</span> : "On-device spam filter active"}
        </span>
        <button onClick={submit} disabled={!signedIn || busy || !body.trim()} className="btn-primary">
          {busy ? "Pinning…" : "Post"}
        </button>
      </div>
    </div>
  );
}
