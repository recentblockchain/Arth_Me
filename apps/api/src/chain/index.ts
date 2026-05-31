import { config } from "../config.js";

/**
 * Thin chain abstraction over the modular L2 (Ethereum L2 / Cosmos appchain
 * hybrid). Each method maps to a smart-contract module in
 * `packages/contracts`. When contract addresses + RPC are configured the
 * adapter would dispatch real transactions via ethers/viem; otherwise it runs
 * in "shadow" mode returning deterministic receipts so the off-chain services
 * can be exercised end-to-end.
 */
export interface TxReceipt {
  hash: string;
  shadow: boolean;
  contract: string;
  method: string;
}

function fakeHash(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return "0x" + h.toString(16).padStart(8, "0").repeat(8);
}

function dispatch(contract: string, method: string, args: unknown[]): TxReceipt {
  const configured = Boolean(config.chain.rpcUrl && config.chain.contracts.didRegistry);
  return {
    hash: fakeHash(contract + method + JSON.stringify(args)),
    shadow: !configured,
    contract,
    method,
  };
}

export const chain = {
  configured: Boolean(config.chain.rpcUrl),
  didRegistry: {
    register: (did: string, docHash: string) =>
      dispatch("ArthDIDRegistry", "register", [did, docHash]),
  },
  reputation: {
    attest: (did: string, dimension: string, score: number) =>
      dispatch("ReputationGraph", "attest", [did, dimension, score]),
  },
  streaming: {
    open: (from: string, to: string, ratePerSecond: string) =>
      dispatch("StreamingPayments", "openStream", [from, to, ratePerSecond]),
    close: (id: string) => dispatch("StreamingPayments", "closeStream", [id]),
  },
  equity: {
    buy: (creator: string, buyer: string, shares: string) =>
      dispatch("CreatorEquityPool", "buyShares", [creator, buyer, shares]),
  },
  governor: {
    propose: (id: string) => dispatch("ArthGovernor", "propose", [id]),
    castVote: (id: string, support: boolean, weight: number) =>
      dispatch("ArthGovernor", "castVote", [id, support, weight]),
  },
};
