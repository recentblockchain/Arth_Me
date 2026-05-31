# Arth_Social — System Architecture

Arth_Social is designed as an **adaptive social layer for the internet** rather
than a conventional application. This document describes the layered architecture
and how the pieces compose.

```
┌──────────────────────────────────────────────────────────────────────────┐
│  CLIENTS    Next.js web · mobile · third-party apps (via @arth-social/sdk) │
└───────────────────────────────┬──────────────────────────────────────────┘
                                 │  REST + Server-Sent Events (streaming)
┌───────────────────────────────▼──────────────────────────────────────────┐
│  API GATEWAY (apps/api)  — auth, rate limiting, routing, SSE multiplexing  │
└──┬─────────┬──────────┬───────────┬───────────┬──────────┬────────────────┘
   │         │          │           │           │          │
┌──▼──┐  ┌───▼────┐ ┌───▼─────┐ ┌───▼──────┐ ┌──▼─────┐ ┌──▼───────┐
│ IDP │  │ REPUT. │ │ CONTENT │ │ MONETIZE │ │  AI    │ │ GOVERN.  │   microservices
│ DID │  │ GRAPH  │ │ IPFS/AR │ │ STREAMS  │ │ AGENT  │ │  DAO     │
└──┬──┘  └───┬────┘ └───┬─────┘ └───┬──────┘ └──┬─────┘ └──┬───────┘
   │         │          │           │           │          │
┌──▼─────────▼──────────┴───────────▼───────────┴──────────▼───────────────┐
│  ON-CHAIN (modular L2: Ethereum L2 / Cosmos appchain hybrid)              │
│   DIDRegistry · ReputationGraph · StreamingPayments ·                     │
│   CreatorEquityPool · AlgorithmMarketplace · ArthGovernor                 │
├───────────────────────────────────────────────────────────────────────────┤
│  OFF-CHAIN STORAGE   IPFS (hot content) · Arweave (permanent) · edge nodes │
│  MESSAGING           libp2p pubsub / direct streams                        │
└───────────────────────────────────────────────────────────────────────────┘
```

## 1. Unified Identity Layer

- **Multi-chain DIDs.** Identities are `did:arth:<chain>:<address>` documents,
  resolvable across chains. The `ArthDIDRegistry` anchors the document hash and
  key material on-chain.
- **Zero-knowledge proofs.** Profiles publish ZK *commitments* (e.g. proof of
  humanity, age, balance threshold, credential ownership) without revealing the
  underlying data. The gateway verifies proofs; only commitments touch chain.
- **Wallet-agnostic.** Auth is a sign-in-with-Ethereum style challenge; any
  wallet (or passkey-backed smart account) can satisfy it.
- **Programmable profile.** Social identity (handles, follows, posts) and
  financial identity (reputation, earnings, equity) resolve to a single object.

## 2. Dynamic Reputation Graph

Reputation = `f(on-chain signals, off-chain signals)` over weighted dimensions
(e.g. *creation*, *curation*, *governance*, *reliability*). On-chain signals come
from `ReputationGraph` attestations; off-chain signals (engagement quality,
moderation outcomes) are computed by the reputation service and periodically
committed. Scores are **expertise-weighted** so a high *governance* score grants
more voting weight in governance, etc.

## 3. Hybrid Data Architecture

- **On-chain (the source of truth for value):** identity anchors, ownership,
  monetization logic, governance. Deployed to a modular L2 for low fees and high
  throughput, with the option of a Cosmos appchain for sovereignty.
- **Off-chain (scale):** content bodies and media live on **IPFS** (hot) and are
  pinned to **Arweave** (permanent). **Edge nodes** cache and serve content +
  feed indexes close to users, eliminating reliance on centralized indexers and
  cutting latency.

## 4. AI-Native Content Layer

- **Personal AI agent per user.** Runs preference learning and acts on the user's
  behalf: curates the feed, filters spam, optimizes engagement timing, and
  negotiates monetization (e.g. accepting a streaming-payment offer that clears a
  reservation price).
- **On-device / edge inference** keeps personalization private — the model runs
  near the user; only opt-in signals leave the device.
- **Algorithm marketplace.** Discovery algorithms are listed on-chain
  (`AlgorithmMarketplace`); users subscribe to the ranking algorithm they want,
  making discovery adaptive and contestable instead of a single opaque feed.

## 5. Continuous Monetization Engine

Shifts from discrete earning events to **real-time value flow**:

- **Streaming micropayments** — value streams per-second while content is
  consumed/engaged (`StreamingPayments`).
- **Reputation-weighted rewards** — reward pools distribute proportionally to
  contribution × reputation.
- **Creator equity pools** — fans invest in a creator; as the creator grows,
  equity holders share the upside (`CreatorEquityPool`).

## 6. Invisible Governance

DAO structures (`ArthGovernor`) combined with AI assistance:

- **Expertise-weighted delegated voting** — delegate to domain experts; weight
  derives from the relevant reputation dimension.
- **Policy simulation** — before execution, the governance service simulates the
  proposal's outcome (treasury impact, reputation distribution shifts) so voters
  see projected effects.

## 7. Composability & Extensibility

Everything is exposed through clean REST/SSE APIs, the `@arth-social/sdk`, and
on-chain modules with stable interfaces — so third-party apps can read identity,
post content, subscribe to feeds, open payment streams, and participate in
governance, effectively treating Arth_Social as shared social infrastructure.

## Service ↔ Contract map

| Service | Off-chain role | On-chain contract(s) |
| --- | --- | --- |
| identity | DID docs, ZK proof verification, auth | `ArthDIDRegistry` |
| reputation | signal aggregation, scoring | `ReputationGraph` |
| content | IPFS/Arweave pinning, feed index | — |
| monetization | stream orchestration, payouts | `StreamingPayments`, `CreatorEquityPool` |
| ai-agent | curation, spam filter, negotiation | `AlgorithmMarketplace` |
| governance | proposals, simulation, tally | `ArthGovernor` |
| messaging | libp2p pubsub / DMs | — |
