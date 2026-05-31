import type { FeedItem, Post } from "@arth-social/shared";
import { db } from "../db/store.js";

/**
 * The personal AI agent's curation core, shared by the content feed and the
 * agent service. Implements the algorithms available in the marketplace as pure
 * ranking functions running at the edge (no network round-trip required).
 */
const SPAM_PATTERNS = [/free .*airdrop/i, /click here/i, /\bguaranteed\b.*\bprofit\b/i, /(.)\1{8,}/];

export function spamScore(post: Post): number {
  let score = 0;
  for (const re of SPAM_PATTERNS) if (re.test(post.body)) score += 0.4;
  if ((post.body.match(/https?:\/\//g)?.length ?? 0) > 3) score += 0.3;
  return Math.min(1, score);
}

export type AlgorithmId = "algo_chrono" | "algo_signal" | "algo_discover" | string;

export function rankFeed(
  viewer: string | undefined,
  algorithm: AlgorithmId,
): FeedItem[] {
  const posts = [...db.posts.values()];
  const following = viewer ? db.follows.get(viewer) ?? new Set<string>() : new Set<string>();

  const items: FeedItem[] = posts.map((post) => {
    const author = db.identities.get(post.author)!;
    const rep = db.reputation.get(post.author);
    const spam = spamScore(post);
    const ageHours = (Date.now() - new Date(post.createdAt).getTime()) / 3_600_000;

    let rankScore: number;
    let aiAnnotation: string | undefined;

    switch (algorithm) {
      case "algo_chrono":
        rankScore = -ageHours;
        break;
      case "algo_discover":
        // boost posts outside the viewer's graph, demote spam
        rankScore =
          (following.has(post.author) ? 0.5 : 1.5) * (rep?.aggregate ?? 100) -
          spam * 1000 -
          ageHours * 2;
        if (!following.has(post.author)) aiAnnotation = "Outside your usual graph";
        break;
      case "algo_signal":
      default: {
        const engagement =
          post.metrics.likes + post.metrics.reposts * 3 + post.metrics.comments * 2;
        rankScore =
          engagement * (1 + (rep?.aggregate ?? 100) / 1000) * (1 - spam) - ageHours * 5;
        if (spam > 0.4) aiAnnotation = "Demoted: likely spam";
        break;
      }
    }

    return {
      post,
      author: {
        did: author.did,
        handle: author.handle,
        displayName: author.displayName,
        avatarUrl: author.avatarUrl,
      },
      rankScore: Math.round(rankScore),
      algorithm,
      aiAnnotation,
    };
  });

  // Spam filter: drop very high-confidence spam entirely
  return items
    .filter((i) => spamScore(i.post) < 0.8)
    .sort((a, b) => b.rankScore - a.rankScore);
}
