/**
 * @arth-social/shared
 * Canonical domain types shared by the API, SDK and web client.
 */

// ───────────────────────── Identity ─────────────────────────

/** A multi-chain decentralized identifier, e.g. `did:arth:42161:0xabc...`. */
export type DID = string;

export interface ZkCommitment {
  /** What is being proven, e.g. "proof-of-humanity", "age>=18". */
  claim: string;
  /** Opaque commitment hash anchored on-chain. */
  commitment: string;
  /** Verification scheme identifier. */
  scheme: "groth16" | "plonk" | "stark" | "semaphore";
  verified: boolean;
}

export interface Identity {
  did: DID;
  handle: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  /** Wallet addresses linked across chains. */
  wallets: { chainId: number; address: string }[];
  zkCommitments: ZkCommitment[];
  createdAt: string;
}

// ───────────────────────── Reputation ─────────────────────────

export type ReputationDimension =
  | "creation"
  | "curation"
  | "governance"
  | "reliability";

export interface ReputationScore {
  did: DID;
  /** 0–1000 per dimension. */
  dimensions: Record<ReputationDimension, number>;
  /** Weighted aggregate, 0–1000. */
  aggregate: number;
  updatedAt: string;
}

// ───────────────────────── Content ─────────────────────────

export interface Post {
  id: string;
  author: DID;
  body: string;
  mediaCids?: string[];
  /** IPFS CID of the canonical content object. */
  cid?: string;
  /** Arweave permanent-storage tx id, once archived. */
  arweaveTx?: string;
  createdAt: string;
  metrics: PostMetrics;
}

export interface PostMetrics {
  likes: number;
  reposts: number;
  comments: number;
  /** Cumulative streamed value, in wei-equivalent string. */
  streamedValue: string;
}

export interface FeedItem {
  post: Post;
  author: Pick<Identity, "did" | "handle" | "displayName" | "avatarUrl">;
  /** Score assigned by the active ranking algorithm. */
  rankScore: number;
  /** Which algorithm produced this ranking. */
  algorithm: string;
  /** AI-agent annotation, e.g. why it surfaced / spam verdict. */
  aiAnnotation?: string;
}

// ───────────────────────── Monetization ─────────────────────────

export interface PaymentStream {
  id: string;
  from: DID;
  to: DID;
  /** Value per second, wei-equivalent string. */
  ratePerSecond: string;
  startedAt: string;
  stoppedAt?: string;
  /** Total streamed so far, wei-equivalent string. */
  streamed: string;
  reason: "engagement" | "subscription" | "tip";
}

export interface CreatorEquity {
  creator: DID;
  /** Total shares issued. */
  totalShares: string;
  /** Current price per share, wei-equivalent string. */
  pricePerShare: string;
  holders: { holder: DID; shares: string }[];
}

// ───────────────────────── AI agent ─────────────────────────

export interface AlgorithmListing {
  id: string;
  name: string;
  author: DID;
  description: string;
  /** Subscription price, wei-equivalent string ("0" = free). */
  price: string;
  subscribers: number;
  /** Average rating 0–5. */
  rating: number;
}

export interface AgentDecision {
  kind: "curate" | "spam-filter" | "negotiate" | "schedule";
  subjectId: string;
  verdict: string;
  confidence: number;
  rationale: string;
}

// ───────────────────────── Governance ─────────────────────────

export type ProposalState =
  | "pending"
  | "active"
  | "simulated"
  | "succeeded"
  | "defeated"
  | "executed";

export interface Proposal {
  id: string;
  proposer: DID;
  title: string;
  description: string;
  state: ProposalState;
  forVotes: number;
  againstVotes: number;
  /** Reputation-weighted simulation of the outcome before execution. */
  simulation?: PolicySimulation;
  createdAt: string;
}

export interface PolicySimulation {
  treasuryDeltaWei: string;
  affectedAccounts: number;
  reputationShift: number;
  projectedOutcome: string;
  confidence: number;
}

// ───────────────────────── API envelope ─────────────────────────

export interface ApiOk<T> {
  ok: true;
  data: T;
}
export interface ApiErr {
  ok: false;
  error: { code: string; message: string };
}
export type ApiResponse<T> = ApiOk<T> | ApiErr;
