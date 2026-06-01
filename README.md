# ArthHire AI

**The Trusted Decentralized Talent Network for the Future of Computing Academia.**

ArthHire AI is a blockchain-powered, AI-driven academic recruitment marketplace focused exclusively
on Computer Science & IT disciplines — Artificial Intelligence, Cybersecurity, Software Engineering,
Data Science, Cloud Computing, Blockchain, Quantum Computing, Human-Centered Computing, Information
Systems, Digital Health Informatics, and Computer Engineering.

> Think **LinkedIn + Glassdoor + HigherEdJobs + a Web3 credential network**, built for computing faculty,
> researchers, postdocs, universities, government labs, and industry research labs.

This repository contains a **production-ready MVP** built with Next.js 14 (App Router), TypeScript, and
Tailwind CSS. It implements all ten core modules with a polished, responsive "academic luxury" UI, a
transparent AI matching engine, a simulated multi-chain blockchain credential layer, analytics
dashboards, and working API workflows.

---

## ✨ Implemented modules

| # | Module | Where |
|---|--------|-------|
| 1 | **AI Recruitment Marketplace** — search, advanced filters, AI-ranked feed | `/marketplace` |
| 2 | **Decentralized Credential Verification** — NFT wallet, on-chain verify | `/credentials` |
| 3 | **AI Faculty Matching Engine** — explainable match/research/teaching/funding/collab scores | `/marketplace`, `/dashboard/candidate` |
| 4 | **Organization Culture Intelligence** — anonymous reviews + AI indices | `/culture` |
| 5 | **Research Ecosystem Analytics** — citation trends, collaboration knowledge map | `/analytics`, `/universities/[id]` |
| 6 | **Community Discussion Platform** — forums, upvotes, verified badges, AMAs | `/community` |
| 7 | **User-Generated Job Posting** — employer pipeline, AI candidate ranking | `/dashboard/employer` |
| 8 | **Blockchain Reputation System** — research/teaching/community/transparency scores (SBT) | `/dashboard/candidate` |
| 9 | **AI Career Copilot** — CV / research / teaching / negotiation / tenure guidance | `/career-coach` |
| 10 | **Decentralized Governance** — DAO proposals & voting | `/governance` |

Plus a marketing **Landing Page** (`/`), **University Profiles** (`/universities`), and **Pricing**
(`/pricing`) covering the Free / Pro / Enterprise revenue model.

---

## 🚀 Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build
npm start            # serve the production build
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
```

The MVP runs **fully offline** — every AI and blockchain workflow has a deterministic mock provider,
so no API keys or wallets are required. Copy `.env.example` → `.env.local` to wire real integrations.

---

## 🧠 AI & ⛓️ Blockchain workflows (API)

The frontend talks to real route handlers that mirror the production microservices:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/ai/match` | `GET` | Ranked, explainable job matches for the candidate (vector-search + re-rank in prod) |
| `/api/ai/coach` | `POST` | Career Copilot replies grounded in the candidate profile (LLM agent in prod) |
| `/api/credentials/verify` | `POST` | On-chain credential verification receipt (Polygon / Ethereum / Hyperledger) |

```bash
curl -X POST localhost:3000/api/ai/coach -H 'content-type: application/json' \
  -d '{"message":"salary negotiation advice"}'

curl -X POST localhost:3000/api/credentials/verify -H 'content-type: application/json' \
  -d '{"credentialId":"cred-phd","chain":"Polygon"}'
```

### Matching engine

`src/lib/matching.ts` is a transparent, deterministic scoring model so the UI can show **why** a
candidate matched. It blends research-interest overlap, citation impact, teaching experience, grant
history, and community reputation into Overall / Research / Teaching / Funding / Collaboration scores.
In production this is backed by **Pinecone** vector search + LLM re-ranking.

### Blockchain layer

`src/lib/blockchain.ts` exposes the same interface the production client would (`verifyCredential`,
`mintCredentialNft`) but resolves deterministically without a wallet. Target architecture:

- **Polygon** — Credential NFTs (ERC-721) via a `CredentialRegistry` contract
- **Ethereum** — anchoring high-value attestations
- **Hyperledger Fabric** — permissioned inter-university verification channel
- Reputation written as a **soulbound token (SBT)**

---

## 🏗️ Architecture

```
src/
├── app/                      # Next.js App Router pages + API routes
│   ├── api/                  # AI match, AI coach, credential verify
│   ├── marketplace/          # job search + dynamic job detail
│   ├── universities/         # institution list + dynamic profile/analytics
│   ├── dashboard/            # candidate & employer dashboards
│   ├── career-coach/         # AI Copilot chat
│   ├── analytics/ culture/ community/ governance/ credentials/ pricing/
│   ├── layout.tsx            # root layout, theme, nav, footer
│   └── globals.css           # academic-luxury theme (dark/light tokens)
├── components/               # ui primitives, navbar, footer, charts, job card
└── lib/
    ├── matching.ts           # explainable AI matching engine
    ├── blockchain.ts         # multi-chain credential layer (simulated)
    ├── coach.ts              # career copilot responder
    ├── types.ts  utils.ts
    └── data/                 # organizations, jobs, candidate, reviews, community
```

### Production technology stack (target)

- **Frontend:** Next.js · React · TypeScript · Tailwind CSS · Framer Motion · Recharts
- **Backend:** Node.js · NestJS · GraphQL microservices
- **Databases:** PostgreSQL (relational) · MongoDB (documents) · Pinecone (vectors)
- **Blockchain:** Polygon · Ethereum · Hyperledger Fabric
- **AI Layer:** Anthropic · OpenAI · Llama models
- **Auth:** OAuth · WalletConnect · SSO
- **Cloud:** AWS · Azure

The MVP isolates each concern behind a small module interface (`lib/matching`, `lib/blockchain`,
`lib/coach`, `lib/data/*`) so each can be swapped for its real microservice without touching the UI.

---

## 🎨 Design

Modern **academic luxury** theme with gold accents, dark/light mode (default dark), research-oriented
dashboards, and interactive analytics. Fully responsive from mobile to desktop.

---

## 📌 MVP scope & next steps

This MVP demonstrates the full product surface with realistic seeded data and working AI/blockchain
workflows. To take it to production:

1. Replace `lib/data/*` with NestJS + GraphQL services over PostgreSQL/MongoDB.
2. Wire `lib/matching` to Pinecone embeddings + an LLM re-ranker.
3. Connect `lib/blockchain` to deployed `CredentialRegistry` contracts + WalletConnect.
4. Add OAuth/SSO auth and role-based access (candidate / employer / community / admin).
5. Stand up the DAO governance contracts and ARTH token.

---

_ArthHire AI — built for the future of computing academia._
