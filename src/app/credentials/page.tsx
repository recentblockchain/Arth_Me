"use client";

import { useState } from "react";
import {
  ShieldCheck,
  Wallet,
  Loader2,
  GraduationCap,
  FileText,
  Lightbulb,
  Award,
  Banknote,
  BadgeCheck,
  ExternalLink,
} from "lucide-react";
import { demoCandidate } from "@/lib/data/candidate";
import { shortHash } from "@/lib/blockchain";
import { Badge, Button, Card } from "@/components/ui";
import { shortAddr, cn } from "@/lib/utils";
import type { Credential } from "@/lib/types";

const typeIcon: Record<string, typeof Award> = {
  "PhD Degree": GraduationCap,
  Publication: FileText,
  Patent: Lightbulb,
  Certification: BadgeCheck,
  Grant: Banknote,
  Award: Award,
};

interface Receipt {
  verified: boolean;
  chain: string;
  txHash: string;
  tokenId: string;
  blockNumber: number;
  confirmations: number;
  registry: string;
}

export default function CredentialsPage() {
  const c = demoCandidate;
  const [busy, setBusy] = useState<string | null>(null);
  const [receipts, setReceipts] = useState<Record<string, Receipt>>({});

  async function verify(cred: Credential) {
    setBusy(cred.id);
    try {
      const res = await fetch("/api/credentials/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credentialId: cred.id, chain: cred.chain }),
      });
      const data = await res.json();
      setReceipts((r) => ({ ...r, [cred.id]: data }));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Wallet header */}
      <Card className="relative overflow-hidden p-6 sm:p-8">
        <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-gold/10 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm text-gold">
              <Wallet className="h-4 w-4" /> Academic Identity Wallet
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold">{c.name}</h1>
            <p className="font-mono text-sm text-muted-foreground">{shortAddr(c.walletAddress)}</p>
          </div>
          <div className="flex gap-6">
            <div className="text-center">
              <div className="font-display text-3xl font-bold text-gold">{c.credentials.length}</div>
              <div className="text-xs text-muted-foreground">Credentials</div>
            </div>
            <div className="text-center">
              <div className="font-display text-3xl font-bold text-emerald-500">
                {c.credentials.filter((x) => x.status === "verified").length}
              </div>
              <div className="text-xs text-muted-foreground">Verified</div>
            </div>
          </div>
        </div>
      </Card>

      <div className="mt-6 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Credential NFTs</h2>
        <div className="flex gap-2 text-xs text-muted-foreground">
          <Badge variant="muted">Polygon</Badge>
          <Badge variant="muted">Ethereum</Badge>
          <Badge variant="muted">Hyperledger</Badge>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {c.credentials.map((cred) => {
          const Icon = typeIcon[cred.type] ?? Award;
          const receipt = receipts[cred.id];
          return (
            <Card key={cred.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gold/15 text-gold">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{cred.title}</h3>
                      <Badge
                        variant={
                          cred.status === "verified" ? "success" : cred.status === "minting" ? "gold" : "muted"
                        }
                      >
                        {cred.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {cred.type} · {cred.issuer} · {cred.year}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>Chain: {cred.chain}</span>
                      <span>Token #{cred.tokenId}</span>
                      <span className="font-mono">{shortHash(cred.txHash)}</span>
                    </div>
                  </div>
                </div>
                <Button
                  variant={receipt ? "outline" : "gold"}
                  size="sm"
                  onClick={() => verify(cred)}
                  disabled={busy === cred.id}
                >
                  {busy === cred.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="h-4 w-4" />
                  )}
                  {receipt ? "Re-verify" : "Verify on-chain"}
                </Button>
              </div>

              {receipt && (
                <div className={cn("mt-4 rounded-lg border bg-emerald-500/5 p-4")}>
                  <div className="flex items-center gap-2 text-sm font-medium text-emerald-500">
                    <ShieldCheck className="h-4 w-4" /> Verified on {receipt.chain}
                  </div>
                  <div className="mt-2 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                    <Field label="Tx hash" value={shortHash(receipt.txHash)} mono />
                    <Field label="Token ID" value={receipt.tokenId} mono />
                    <Field label="Block" value={receipt.blockNumber.toLocaleString()} />
                    <Field label="Confirmations" value={String(receipt.confirmations)} />
                    <Field label="Registry" value={receipt.registry} mono span />
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <Card className="mt-6 flex flex-col items-center gap-3 border-dashed p-8 text-center">
        <Award className="h-8 w-8 text-gold" />
        <h3 className="font-display text-lg font-semibold">Add a new credential</h3>
        <p className="max-w-md text-sm text-muted-foreground">
          Upload a PhD, publication, patent, grant, or award. We verify it with the issuer and mint a
          tamper-proof NFT to your academic identity wallet.
        </p>
        <Button variant="gold">
          <ExternalLink className="h-4 w-4" /> Mint Credential NFT
        </Button>
      </Card>
    </div>
  );
}

function Field({ label, value, mono, span }: { label: string; value: string; mono?: boolean; span?: boolean }) {
  return (
    <div className={span ? "sm:col-span-2" : ""}>
      <span className="text-muted-foreground/70">{label}: </span>
      <span className={mono ? "font-mono break-all text-foreground/80" : "text-foreground/80"}>{value}</span>
    </div>
  );
}
