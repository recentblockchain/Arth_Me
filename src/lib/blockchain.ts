// ============================================================
// ArthHire AI — Blockchain integration layer (simulated)
// ------------------------------------------------------------
// Production architecture:
//   * Credential NFTs minted on Polygon (ERC-721) via the
//     CredentialRegistry contract.
//   * High-value attestations anchored on Ethereum L1.
//   * Institutional verification handled by a Hyperledger Fabric
//     permissioned channel between member universities.
//   * Reputation scores written to an on-chain SBT (soulbound).
//
// This module exposes the same interface the production client
// would, but resolves deterministically without a wallet so the
// MVP is fully runnable offline.
// ============================================================

import { pseudoHash } from "./utils";

export type Chain = "Polygon" | "Ethereum" | "Hyperledger Fabric";

export interface VerificationReceipt {
  verified: boolean;
  chain: Chain;
  txHash: string;
  tokenId: string;
  blockNumber: number;
  confirmations: number;
  registry: string;
  timestamp: string;
}

const REGISTRY: Record<Chain, string> = {
  Polygon: "0xA11ce0000Credential0Registry0Polygon000000001",
  Ethereum: "0xBeEf0000Credential0Registry0Ethereum0000000002",
  "Hyperledger Fabric": "fabric://arthhire/channel/credentials",
};

export function verifyCredential(input: {
  credentialId: string;
  chain?: Chain;
}): VerificationReceipt {
  const chain: Chain = input.chain ?? "Polygon";
  const hash = pseudoHash(input.credentialId + chain);
  const block = 40_000_000 + (parseInt(hash.slice(2, 10), 16) % 5_000_000);
  return {
    verified: true,
    chain,
    txHash: hash,
    tokenId: (parseInt(hash.slice(10, 18), 16) % 1_000_000).toString(),
    blockNumber: block,
    confirmations: 12 + (parseInt(hash.slice(18, 22), 16) % 200),
    registry: REGISTRY[chain],
    timestamp: new Date().toISOString(),
  };
}

export function mintCredentialNft(input: {
  owner: string;
  credentialId: string;
  chain?: Chain;
}): VerificationReceipt {
  // In production: registry.mint(owner, metadataURI) -> tokenId
  return verifyCredential({ credentialId: input.credentialId + input.owner, chain: input.chain });
}

export function shortHash(hash: string): string {
  if (hash.startsWith("fabric://")) return hash;
  return `${hash.slice(0, 8)}…${hash.slice(-6)}`;
}
