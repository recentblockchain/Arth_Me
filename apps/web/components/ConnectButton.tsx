"use client";
import { useEffect, useState } from "react";
import { arth, persistToken, clearToken, currentDid } from "@/lib/arth";

/**
 * Wallet-agnostic sign-in. Uses an injected EIP-1193 wallet when present;
 * otherwise falls back to a deterministic demo identity so the platform is fully
 * explorable without a wallet installed.
 */
export function ConnectButton() {
  const [did, setDid] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => setDid(currentDid()), []);

  async function connect() {
    setBusy(true);
    try {
      let address: string;
      let signature = "0xdemo";
      const eth = (window as unknown as { ethereum?: any }).ethereum;
      if (eth?.request) {
        const accounts: string[] = await eth.request({ method: "eth_requestAccounts" });
        address = accounts[0];
        const { message } = await arth.identity.challenge(address);
        signature = await eth.request({ method: "personal_sign", params: [message, address] });
      } else {
        // demo identity (Ada from the seed set)
        address = "0x2222222222222222222222222222222222222222";
      }
      const { token, did } = await arth.identity.signIn(address, signature);
      persistToken(token, did);
      setDid(did);
    } catch (e) {
      console.error(e);
    } finally {
      setBusy(false);
    }
  }

  function disconnect() {
    clearToken();
    setDid(null);
  }

  if (did) {
    const short = did.split(":").pop()!.slice(0, 6);
    return (
      <button onClick={disconnect} className="btn-ghost" title={did}>
        <span className="h-2 w-2 rounded-full bg-arth-teal" />
        {short}…
      </button>
    );
  }
  return (
    <button onClick={connect} disabled={busy} className="btn-primary">
      {busy ? "Connecting…" : "Connect"}
    </button>
  );
}
