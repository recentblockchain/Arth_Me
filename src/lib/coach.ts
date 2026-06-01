// ============================================================
// ArthHire AI — Career Copilot
// A retrieval-style responder. In production this routes to an
// LLM agent (Anthropic / OpenAI / Llama) with the candidate's
// profile + retrieved jobs as context. Offline it returns curated,
// grounded guidance so the workflow is demonstrable end-to-end.
// ============================================================

import type { CandidateProfile } from "./types";

export interface CoachReply {
  answer: string;
  suggestions: string[];
  citations?: string[];
}

interface Intent {
  keys: string[];
  build: (c: CandidateProfile) => CoachReply;
}

const intents: Intent[] = [
  {
    keys: ["cv", "resume", "curriculum"],
    build: (c) => ({
      answer:
        `Reviewing your CV against ${c.discipline} faculty norms:\n\n` +
        `• **Lead with impact** — your ${c.metrics.publications} publications and h-index of ${c.metrics.hIndex} are strong; surface your 5 most-cited works above the fold.\n` +
        `• **Quantify funding** — your $${c.metrics.grantsUsd}M in grants is a differentiator for tenure-track lines; give each grant a one-line outcome.\n` +
        `• **Tighten teaching** — ${c.metrics.teachingYears} years of teaching should map to specific courses and student outcomes.\n` +
        `• **Add a research-vision line** — committees skim for a 1-sentence agenda; make yours unmissable.`,
      suggestions: ["Draft my research statement", "How do I frame industry experience?", "Salary benchmark for my profile"],
    }),
  },
  {
    keys: ["research statement", "research vision", "agenda"],
    build: (c) => ({
      answer:
        `A compelling research statement for a ${c.discipline} candidate follows three beats:\n\n` +
        `1. **The problem & why now** — anchor to a trend committees recognize (e.g. trustworthy AI, post-quantum security).\n` +
        `2. **Your unique angle** — tie it to your track record: ${c.researchInterests.join(", ")}.\n` +
        `3. **The 5-year arc** — two concrete thrusts, expected funding sources, and the students you'd train.\n\n` +
        `Given your profile, lead with calibrated/trustworthy ML — it bridges your publications and your grant history.`,
      suggestions: ["Review my teaching statement", "What grants should I target?", "Mock tenure timeline"],
    }),
  },
  {
    keys: ["teaching statement", "teaching philosophy"],
    build: (c) => ({
      answer:
        `Teaching statement guidance based on your ${c.metrics.teachingYears} years of experience:\n\n` +
        `• Open with a **concrete classroom moment**, not abstractions.\n` +
        `• Show **evidence**: evaluation trends, redesigned courses, mentee outcomes.\n` +
        `• Connect teaching to research — demonstrate you bring ${c.discipline} frontiers into the classroom.\n` +
        `• Close with **inclusive pedagogy** specifics; committees increasingly weight this.`,
      suggestions: ["Salary negotiation advice", "Prep me for the job talk", "Find matching jobs"],
    }),
  },
  {
    keys: ["salary", "negotiat", "offer", "package"],
    build: (c) => ({
      answer:
        `Negotiation playbook for ${c.discipline} faculty offers:\n\n` +
        `• **Benchmark first** — comparable tenure-track AI roles range ~$160K–$210K base in the US; your profile sits in the upper band.\n` +
        `• **The startup package is the real lever** — for your area prioritize **GPU/compute allocation** and PhD student lines over base salary.\n` +
        `• **Negotiate the tenure clock & teaching relief** for year one.\n` +
        `• Use **competing offers** as anchors, and get every commitment in writing.`,
      suggestions: ["Draft a counter-offer email", "Research impact forecast", "Compare two offers"],
    }),
  },
  {
    keys: ["tenure", "promotion"],
    build: (c) => ({
      answer:
        `Tenure preparation roadmap (typical 6-year clock):\n\n` +
        `• **Years 1–2:** establish independence — first-author-free senior papers, submit your first major grant.\n` +
        `• **Years 3–4:** build the funding base and a recognizable research identity; cultivate external letter-writers now.\n` +
        `• **Years 5–6:** consolidate impact narrative. With h-index ${c.metrics.hIndex} you're tracking well; focus on *field-normalized* impact and service.\n\n` +
        `Your transparency reputation (${c.reputation.hiringTransparency}/100) and on-chain credentials will streamline the dossier-verification step.`,
      suggestions: ["What's my retention risk read?", "Grant opportunities for me", "Improve my reputation score"],
    }),
  },
  {
    keys: ["grant", "funding", "nsf", "nserc"],
    build: (c) => ({
      answer:
        `Grant strategy for your profile ($${c.metrics.grantsUsd}M secured to date):\n\n` +
        `• **Near-term:** an NSF CAREER-style early-investigator award fits your trajectory — frame a single integrated research+education plan.\n` +
        `• **Collaborative:** target a multi-PI center grant in trustworthy AI; your community score (${c.reputation.community}) helps assemble the team.\n` +
        `• **Industry:** convert your ${c.metrics.industryYears} years of industry ties into a sponsored-research agreement for unrestricted funds.`,
      suggestions: ["Forecast my research impact", "Draft a CAREER summary", "Find matching jobs"],
    }),
  },
];

const fallback = (c: CandidateProfile): CoachReply => ({
  answer:
    `I'm your ArthHire Career Copilot. I can ground advice in your live profile — ${c.metrics.publications} papers, ` +
    `h-index ${c.metrics.hIndex}, $${c.metrics.grantsUsd}M grants, ${c.metrics.teachingYears} yrs teaching.\n\n` +
    `Ask me to review your CV, research or teaching statement, plan grants, prep for tenure, or coach you through salary negotiation.`,
  suggestions: ["Review my CV", "Draft my research statement", "Salary negotiation advice", "Tenure preparation plan"],
});

export function getCoachReply(message: string, candidate: CandidateProfile): CoachReply {
  const m = message.toLowerCase();
  const hit = intents.find((i) => i.keys.some((k) => m.includes(k)));
  return hit ? hit.build(candidate) : fallback(candidate);
}
