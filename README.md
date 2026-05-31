<div align="center">
  <img src="apps/web/public/logo.svg" alt="Arth_Social" width="120" />

  # Arth_Social

  **An adaptive social layer for the internet — not just another app.**

  Web2-grade experience · Web3-native ownership, composability & decentralization

  <sub>Built by the <b>Blockchain Data Intelligence Lab</b></sub>
</div>

---

Arth_Social is a next-generation Web3 social platform architected as foundational
infrastructure for the next era of social networking. It delivers a seamless,
real-time, streaming-enabled experience while embedding user ownership,
composability, and decentralization at every layer.

## Pillars

| Pillar | What it means in Arth_Social |
| --- | --- |
| **Unified Identity** | Multi-chain DIDs with zero-knowledge proofs — privacy-preserving, portable, wallet-agnostic access. Social + financial identity merge into one programmable profile. |
| **Dynamic Reputation Graph** | On-chain + off-chain behavioral signals combine into an expertise-weighted, programmable reputation score. |
| **Hybrid Data Architecture** | Identity, ownership & monetization on a modular L2 (Ethereum L2 / Cosmos appchain hybrid); content on IPFS + Arweave served by edge nodes — no centralized indexers. |
| **AI-Native Content Layer** | A personal AI agent per user curates feeds, filters spam, optimizes engagement, and negotiates monetization. Plus an open algorithm marketplace. |
| **Continuous Monetization** | Real-time value flow: streaming micropayments tied to engagement, reputation-weighted rewards, and creator equity pools. |
| **Invisible Governance** | DAO + AI-assisted decision-making, expertise-weighted delegated voting, and policy outcome simulation before execution. |

## Monorepo layout

```
arth-social/
├── apps/
│   ├── web/          Next.js frontend — responsive, real-time, streaming UI
│   └── api/          Node.js modular microservice gateway
├── packages/
│   ├── contracts/    Solidity smart-contract modules (Hardhat)
│   ├── sdk/          TypeScript SDK for third-party composability
│   └── shared/       Shared domain types & schemas
└── docs/             Architecture & protocol documentation
```

The backend is composed as independently-deployable microservices
(`identity`, `reputation`, `content`, `monetization`, `ai-agent`,
`governance`, `messaging`) mounted behind a single gateway so the whole system
runs from one process in development and scales out in production.

## Quick start

```bash
# 1. Install (npm workspaces)
npm install

# 2. Configure
cp .env.example .env

# 3. Run the full stack (API on :4000, Web on :3000)
npm run dev
```

Then open **http://localhost:3000**.

### Individual targets

```bash
npm run dev:api          # backend gateway only
npm run dev:web          # frontend only
npm run build            # build shared → sdk → api → web
npm run build:contracts  # compile smart contracts (Hardhat)
npm run test             # run workspace tests
```

## Smart contract modules

| Contract | Responsibility |
| --- | --- |
| `ArthDIDRegistry` | Multi-chain DID registration, ZK-proof commitments, key rotation |
| `ReputationGraph` | Programmable, expertise-weighted reputation attestations |
| `StreamingPayments` | Per-second streaming micropayments tied to engagement |
| `CreatorEquityPool` | Invest in & share upside from a creator's growth |
| `AlgorithmMarketplace` | List, license & rank discovery algorithms |
| `ArthGovernor` | DAO governance with delegated, reputation-weighted voting |

See [`packages/contracts`](packages/contracts) and
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## SDK

Third-party apps plug into the ecosystem via [`@arth-social/sdk`](packages/sdk):

```ts
import { ArthClient } from "@arth-social/sdk";

const arth = new ArthClient({ baseUrl: "http://localhost:4000" });
const { token } = await arth.identity.signIn("0xabc...", "0xsignature");
arth.setToken(token);
const feed = await arth.feed.list({ algorithm: "algo_signal" });
```

## License

MIT © Blockchain Data Intelligence Lab
