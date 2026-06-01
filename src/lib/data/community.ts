import type { ForumThread, Proposal } from "../types";

export const forumCategories = [
  "AI Faculty Jobs",
  "Cybersecurity Jobs",
  "Blockchain Research",
  "Software Engineering Faculty",
  "Postdoctoral Opportunities",
  "Tenure Process Discussions",
];

export const threads: ForumThread[] = [
  {
    id: "th-001",
    category: "AI Faculty Jobs",
    title: "Negotiating startup packages for tenure-track AI roles in 2026",
    author: "Dr. Priya Nair",
    verified: true,
    upvotes: 342,
    replies: 58,
    excerpt:
      "Compute is now the biggest line item. Here's what I learned negotiating GPU allocations and cluster access alongside the standard lab budget...",
    createdAt: "2026-05-26",
    tags: ["Negotiation", "Compute", "Startup Package"],
  },
  {
    id: "th-002",
    category: "Tenure Process Discussions",
    title: "How citation metrics actually factor into tenure committees",
    author: "Prof. Daniel Okafor",
    verified: true,
    upvotes: 287,
    replies: 41,
    excerpt:
      "h-index gets thrown around, but field-normalized impact and venue quality matter more than raw counts. Breaking down what committees weigh...",
    createdAt: "2026-05-24",
    tags: ["Tenure", "Metrics", "Committees"],
  },
  {
    id: "th-003",
    category: "Cybersecurity Jobs",
    title: "Post-quantum cryptography hiring surge — what to expect",
    author: "Dr. Lena Hoffmann",
    verified: true,
    upvotes: 211,
    replies: 33,
    excerpt:
      "With NIST PQC standards finalized, universities and labs are racing to build groups. Here's the landscape of openings and the skills in demand...",
    createdAt: "2026-05-21",
    tags: ["PQC", "Hiring", "Security"],
  },
  {
    id: "th-004",
    category: "Blockchain Research",
    title: "AMA: 10 years building decentralized identity systems",
    author: "Prof. Marcus Chen",
    verified: true,
    upvotes: 198,
    replies: 77,
    excerpt:
      "Ask me anything about SSI, verifiable credentials, and bringing academic credential verification on-chain. I'll be answering all week...",
    createdAt: "2026-05-20",
    tags: ["AMA", "Decentralized Identity", "VCs"],
  },
  {
    id: "th-005",
    category: "Postdoctoral Opportunities",
    title: "Transitioning from industry research back to academia",
    author: "Dr. Aisha Rahman",
    verified: false,
    upvotes: 156,
    replies: 29,
    excerpt:
      "After 4 years at an industry lab, I made the jump back to a faculty track. The publication gap and teaching narrative were the hardest parts...",
    createdAt: "2026-05-18",
    tags: ["Career", "Industry", "Transition"],
  },
  {
    id: "th-006",
    category: "Software Engineering Faculty",
    title: "Modernizing SE curricula: teaching cloud-native by default",
    author: "Prof. Tomás Silva",
    verified: true,
    upvotes: 134,
    replies: 22,
    excerpt:
      "We replaced the monolith-first capstone with a containerized microservices project. Student outcomes and industry feedback improved markedly...",
    createdAt: "2026-05-15",
    tags: ["Curriculum", "Cloud-Native", "Teaching"],
  },
];

export const proposals: Proposal[] = [
  {
    id: "prop-001",
    title: "ARTH-12: Adopt zk-proof credential verification standard",
    category: "Verification",
    summary:
      "Migrate credential attestation to zero-knowledge proofs so candidates can prove degree authenticity without exposing the full document.",
    status: "Active",
    votesFor: 184_200,
    votesAgainst: 21_400,
    quorum: 150_000,
    endsAt: "2026-06-09",
    proposer: "0xA11ce…f0Re",
  },
  {
    id: "prop-002",
    title: "ARTH-13: Anonymous review staking to reduce spam",
    category: "Policy",
    summary:
      "Require a small refundable token stake to post culture reviews, slashed only for content flagged and confirmed as fraudulent by moderators.",
    status: "Active",
    votesFor: 96_800,
    votesAgainst: 88_300,
    quorum: 150_000,
    endsAt: "2026-06-12",
    proposer: "0xBeEf…21cD",
  },
  {
    id: "prop-003",
    title: "ARTH-10: Add Quantum Computing as a first-class discipline",
    category: "Roadmap",
    summary:
      "Promote Quantum Computing from a tag to a top-level discipline with dedicated forums, analytics, and matching weights.",
    status: "Passed",
    votesFor: 241_500,
    votesAgainst: 12_900,
    quorum: 150_000,
    endsAt: "2026-05-15",
    proposer: "0xC0de…9a7B",
  },
  {
    id: "prop-004",
    title: "ARTH-14: Verified-faculty badge appeal process",
    category: "Community",
    summary:
      "Establish a transparent appeals workflow for badge revocations, reviewed by a rotating committee of verified faculty.",
    status: "Queued",
    votesFor: 0,
    votesAgainst: 0,
    quorum: 150_000,
    endsAt: "2026-06-22",
    proposer: "0xDA0…4eF1",
  },
];
