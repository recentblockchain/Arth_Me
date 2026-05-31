/**
 * @arth-social/sdk
 *
 * The official client for building on Arth_Social. Wraps the gateway's REST +
 * SSE surface so third-party apps can read identity, post & stream content, open
 * payment streams, and participate in governance — treating Arth_Social as
 * shared social infrastructure.
 *
 * @example
 * ```ts
 * import { ArthClient } from "@arth-social/sdk";
 * const arth = new ArthClient({ baseUrl: "http://localhost:4000" });
 * const { token } = await arth.identity.signIn("0xabc...", "0xsignature");
 * arth.setToken(token);
 * const feed = await arth.feed.list({ algorithm: "algo_signal" });
 * ```
 */
import type {
  AgentDecision,
  AlgorithmListing,
  CreatorEquity,
  FeedItem,
  Identity,
  PaymentStream,
  Post,
  Proposal,
  ReputationScore,
  ApiResponse,
} from "@arth-social/shared";

export interface ArthClientOptions {
  baseUrl: string;
  token?: string;
  /** Custom fetch (e.g. for SSR / testing). Defaults to global fetch. */
  fetch?: typeof fetch;
}

class ArthError extends Error {
  constructor(public code: string, message: string) {
    super(message);
    this.name = "ArthError";
  }
}

export class ArthClient {
  private baseUrl: string;
  private token?: string;
  private fetchImpl: typeof fetch;

  constructor(opts: ArthClientOptions) {
    this.baseUrl = opts.baseUrl.replace(/\/$/, "");
    this.token = opts.token;
    this.fetchImpl = opts.fetch ?? globalThis.fetch.bind(globalThis);
  }

  setToken(token?: string) {
    this.token = token;
  }

  private async req<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await this.fetchImpl(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        "content-type": "application/json",
        ...(this.token ? { authorization: `Bearer ${this.token}` } : {}),
        ...(init?.headers ?? {}),
      },
    });
    const body = (await res.json()) as ApiResponse<T>;
    if (!body.ok) throw new ArthError(body.error.code, body.error.message);
    return body.data;
  }

  private sse(path: string, onEvent: (event: string, data: unknown) => void) {
    const url = `${this.baseUrl}${path}`;
    // EventSource is available in browsers; Node 22+ exposes it globally too.
    const ES = (globalThis as { EventSource?: typeof EventSource }).EventSource;
    if (!ES) throw new Error("EventSource not available in this runtime");
    const es = new ES(url);
    es.onmessage = (e) => onEvent("message", JSON.parse(e.data));
    for (const ev of ["post", "metrics", "accrual", "message"]) {
      es.addEventListener(ev, (e) =>
        onEvent(ev, JSON.parse((e as MessageEvent).data)),
      );
    }
    return () => es.close();
  }

  // ── identity ──
  identity = {
    resolve: (did: string) => this.req<Identity>(`/v1/identity/${did}`),
    list: () => this.req<Identity[]>(`/v1/identity`),
    challenge: (address: string) =>
      this.req<{ message: string; nonce: string }>(`/v1/identity/auth/challenge`, {
        method: "POST",
        body: JSON.stringify({ address }),
      }),
    signIn: async (address: string, signature: string, chainId = 42161) => {
      await this.identity.challenge(address);
      return this.req<{ token: string; did: string }>(`/v1/identity/auth/verify`, {
        method: "POST",
        body: JSON.stringify({ address, signature, chainId }),
      });
    },
    commitZkProof: (claim: string, proof: string, scheme = "semaphore") =>
      this.req<{ commitment: string }>(`/v1/identity/zk/commit`, {
        method: "POST",
        body: JSON.stringify({ claim, proof, scheme }),
      }),
    follow: (did: string) =>
      this.req<{ following: boolean }>(`/v1/identity/${did}/follow`, { method: "POST" }),
  };

  // ── reputation ──
  reputation = {
    get: (did: string) => this.req<ReputationScore>(`/v1/reputation/${did}`),
    leaderboard: () => this.req<ReputationScore[]>(`/v1/reputation`),
    signal: (subject: string, dimension: string, delta: number) =>
      this.req(`/v1/reputation/signal`, {
        method: "POST",
        body: JSON.stringify({ subject, dimension, delta }),
      }),
  };

  // ── content / feed ──
  feed = {
    list: (opts?: { algorithm?: string }) =>
      this.req<FeedItem[]>(`/v1/content/feed?algorithm=${opts?.algorithm ?? "algo_signal"}`),
    stream: (onEvent: (event: string, data: unknown) => void) =>
      this.sse(`/v1/content/feed/stream`, onEvent),
  };

  content = {
    create: (body: string, mediaCids?: string[]) =>
      this.req<{ post: Post; ipfsUrl: string }>(`/v1/content/posts`, {
        method: "POST",
        body: JSON.stringify({ body, mediaCids }),
      }),
    byAuthor: (author: string) => this.req<Post[]>(`/v1/content/posts?author=${author}`),
    engage: (id: string, kind: "like" | "repost" | "comment") =>
      this.req(`/v1/content/posts/${id}/engage`, {
        method: "POST",
        body: JSON.stringify({ kind }),
      }),
    archive: (id: string) =>
      this.req<{ arweaveTx: string; url: string }>(`/v1/content/posts/${id}/archive`, {
        method: "POST",
      }),
  };

  // ── monetization ──
  monetization = {
    openStream: (to: string, ratePerSecond: string, reason = "engagement") =>
      this.req<{ stream: PaymentStream }>(`/v1/monetization/streams`, {
        method: "POST",
        body: JSON.stringify({ to, ratePerSecond, reason }),
      }),
    stopStream: (id: string) =>
      this.req(`/v1/monetization/streams/${id}/stop`, { method: "POST" }),
    liveStreams: (onEvent: (event: string, data: unknown) => void) =>
      this.sse(`/v1/monetization/streams/live`, onEvent),
    equity: (creator: string) =>
      this.req<CreatorEquity>(`/v1/monetization/equity/${creator}`),
    buyEquity: (creator: string, shares: string) =>
      this.req<{ equity: CreatorEquity; cost: string }>(
        `/v1/monetization/equity/${creator}/buy`,
        { method: "POST", body: JSON.stringify({ shares }) },
      ),
  };

  // ── AI agent ──
  agent = {
    curate: (algorithm = "algo_signal") =>
      this.req<{ items: FeedItem[]; model: string }>(`/v1/ai/curate?algorithm=${algorithm}`),
    spamCheck: (body: string) =>
      this.req<AgentDecision>(`/v1/ai/spam-check`, {
        method: "POST",
        body: JSON.stringify({ body }),
      }),
    negotiate: (counterparty: string, offeredRatePerSecond: string) =>
      this.req<{ decision: AgentDecision; counterRatePerSecond: string }>(
        `/v1/ai/negotiate`,
        { method: "POST", body: JSON.stringify({ counterparty, offeredRatePerSecond }) },
      ),
    algorithms: () => this.req<AlgorithmListing[]>(`/v1/ai/algorithms`),
  };

  // ── governance ──
  governance = {
    proposals: () => this.req<Proposal[]>(`/v1/governance/proposals`),
    propose: (title: string, description: string) =>
      this.req<Proposal>(`/v1/governance/proposals`, {
        method: "POST",
        body: JSON.stringify({ title, description }),
      }),
    simulate: (id: string) =>
      this.req(`/v1/governance/proposals/${id}/simulate`, { method: "POST" }),
    vote: (id: string, support: boolean) =>
      this.req<{ weight: number }>(`/v1/governance/proposals/${id}/vote`, {
        method: "POST",
        body: JSON.stringify({ support }),
      }),
    delegate: (to: string) =>
      this.req(`/v1/governance/delegate`, { method: "POST", body: JSON.stringify({ to }) }),
  };
}

export * from "@arth-social/shared";
