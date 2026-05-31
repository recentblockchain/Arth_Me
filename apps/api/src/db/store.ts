import type {
  AlgorithmListing,
  CreatorEquity,
  Identity,
  PaymentStream,
  Post,
  Proposal,
  ReputationScore,
} from "@arth-social/shared";

/**
 * In-memory data store with deterministic seed data. In production each slice is
 * backed by its owning microservice's datastore + the L2 contracts; here it lets
 * the whole platform run from a single process for development and demos.
 */
interface DB {
  identities: Map<string, Identity>;
  reputation: Map<string, ReputationScore>;
  posts: Map<string, Post>;
  streams: Map<string, PaymentStream>;
  equity: Map<string, CreatorEquity>;
  algorithms: Map<string, AlgorithmListing>;
  proposals: Map<string, Proposal>;
  follows: Map<string, Set<string>>; // did -> set of followed dids
}

const now = () => new Date().toISOString();

function seedIdentity(
  did: string,
  handle: string,
  displayName: string,
  bio: string,
): Identity {
  return {
    did,
    handle,
    displayName,
    bio,
    avatarUrl: `https://api.dicebear.com/9.x/identicon/svg?seed=${handle}`,
    wallets: [{ chainId: 42161, address: did.split(":").pop()! }],
    zkCommitments: [
      {
        claim: "proof-of-humanity",
        commitment: "0x" + "ab".repeat(16),
        scheme: "semaphore",
        verified: true,
      },
    ],
    createdAt: now(),
  };
}

export const db: DB = {
  identities: new Map(),
  reputation: new Map(),
  posts: new Map(),
  streams: new Map(),
  equity: new Map(),
  algorithms: new Map(),
  proposals: new Map(),
  follows: new Map(),
};

function seed() {
  const people = [
    [
      "did:arth:42161:0x1111111111111111111111111111111111111111",
      "satoshi",
      "Satoshi N.",
      "Building money for the internet.",
    ],
    [
      "did:arth:42161:0x2222222222222222222222222222222222222222",
      "ada",
      "Ada Lovelace",
      "Composing programs and poetry.",
    ],
    [
      "did:arth:42161:0x3333333333333333333333333333333333333333",
      "vitalik",
      "V. B.",
      "Decentralize everything (responsibly).",
    ],
  ] as const;

  for (const [did, handle, name, bio] of people) {
    db.identities.set(did, seedIdentity(did, handle, name, bio));
    db.reputation.set(did, {
      did,
      dimensions: {
        creation: 600 + Math.floor(Math.random() * 300),
        curation: 500 + Math.floor(Math.random() * 300),
        governance: 400 + Math.floor(Math.random() * 400),
        reliability: 700 + Math.floor(Math.random() * 200),
      },
      aggregate: 0,
      updatedAt: now(),
    });
    db.follows.set(did, new Set());
  }
  // recompute aggregates
  for (const r of db.reputation.values()) {
    const d = r.dimensions;
    r.aggregate = Math.round(
      d.creation * 0.3 +
        d.curation * 0.25 +
        d.governance * 0.2 +
        d.reliability * 0.25,
    );
  }

  const [satoshi, ada, vitalik] = people.map((p) => p[0]);
  db.follows.get(satoshi)!.add(ada);
  db.follows.get(ada)!.add(vitalik);
  db.follows.get(vitalik)!.add(satoshi);

  const posts: Array<[string, string]> = [
    [satoshi, "Streaming micropayments are live — value now flows per second, not per click."],
    [ada, "Your AI agent should work for you, not the platform. In Arth_Social it does."],
    [vitalik, "Reputation that's expertise-weighted makes governance both fast and legitimate."],
    [ada, "Posted my new essay to IPFS + archived to Arweave. Permanent, portable, mine."],
    [satoshi, "Bought equity in @ada's creator pool. Sharing the upside of great work."],
  ];
  posts.forEach(([author, body], i) => {
    const id = `post_${i + 1}`;
    db.posts.set(id, {
      id,
      author,
      body,
      cid: "bafy" + "deadbeef".repeat(4).slice(0, 40),
      createdAt: new Date(Date.now() - (posts.length - i) * 3600_000).toISOString(),
      metrics: {
        likes: Math.floor(Math.random() * 400),
        reposts: Math.floor(Math.random() * 80),
        comments: Math.floor(Math.random() * 50),
        streamedValue: String(Math.floor(Math.random() * 1e15)),
      },
    });
  });

  db.equity.set(ada, {
    creator: ada,
    totalShares: "1000",
    pricePerShare: "2500000000000000", // 0.0025 ETH
    holders: [{ holder: satoshi, shares: "40" }],
  });

  const algos: AlgorithmListing[] = [
    {
      id: "algo_chrono",
      name: "Chronological",
      author: satoshi,
      description: "Pure reverse-chronological feed. No black boxes.",
      price: "0",
      subscribers: 1284,
      rating: 4.6,
    },
    {
      id: "algo_signal",
      name: "High-Signal",
      author: ada,
      description: "Ranks by reputation-weighted engagement quality, demotes spam.",
      price: "1000000000000000",
      subscribers: 5821,
      rating: 4.8,
    },
    {
      id: "algo_discover",
      name: "Serendipity",
      author: vitalik,
      description: "Surfaces high-quality posts outside your usual graph.",
      price: "500000000000000",
      subscribers: 3045,
      rating: 4.4,
    },
  ];
  algos.forEach((a) => db.algorithms.set(a.id, a));

  db.proposals.set("prop_1", {
    id: "prop_1",
    proposer: vitalik,
    title: "Raise streaming-reward pool to 5% of protocol fees",
    description:
      "Increase the share of protocol fees routed to the reputation-weighted streaming-reward pool from 3% to 5% to better fund active creators.",
    state: "active",
    forVotes: 12_400,
    againstVotes: 3_100,
    createdAt: now(),
  });
}

seed();
