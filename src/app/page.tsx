import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  BrainCircuit,
  Network,
  BarChart3,
  MessageSquare,
  Vote,
  Award,
  Building2,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { Badge, Button, Card, SectionHeading } from "@/components/ui";
import { JobCard } from "@/components/job-card";
import { jobs } from "@/lib/data/jobs";
import { organizations } from "@/lib/data/organizations";
import { formatNumber } from "@/lib/utils";

const disciplines = [
  "Artificial Intelligence",
  "Cybersecurity",
  "Software Engineering",
  "Data Science",
  "Blockchain",
  "Quantum Computing",
  "Cloud Computing",
  "Human-Centered Computing",
];

const modules = [
  {
    icon: BrainCircuit,
    title: "AI Faculty Matching Engine",
    desc: "ML scoring across publications, grants, teaching, and citations generates explainable match, research-alignment, and funding-potential scores.",
  },
  {
    icon: ShieldCheck,
    title: "Decentralized Credential Verification",
    desc: "PhDs, publications, patents, and grants minted as tamper-proof NFTs on Polygon, Ethereum, and Hyperledger Fabric.",
  },
  {
    icon: Network,
    title: "Organization Culture Intelligence",
    desc: "Anonymous, decentralized reviews surface Culture Health, Faculty Satisfaction, and Retention Risk scores.",
  },
  {
    icon: BarChart3,
    title: "Research Ecosystem Analytics",
    desc: "University dashboards with citation networks, grant performance, and collaboration knowledge maps.",
  },
  {
    icon: MessageSquare,
    title: "Community & Reputation",
    desc: "Verified-faculty forums with on-chain Research, Teaching, and Community reputation scores.",
  },
  {
    icon: Vote,
    title: "Decentralized Governance",
    desc: "DAO-inspired voting on platform policies, verification standards, and the feature roadmap.",
  },
];

const stats = [
  { label: "Open faculty roles", value: 12840 },
  { label: "Verified institutions", value: 1320 },
  { label: "On-chain credentials", value: 184000 },
  { label: "Avg. match accuracy", value: 94, suffix: "%" },
];

export default function HomePage() {
  const featured = jobs.filter((j) => j.featured).slice(0, 3);
  const topOrgs = [...organizations].sort((a, b) => a.ranking - b.ranking).slice(0, 6);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-grid">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="gold" className="mb-5">
              <Sparkles className="h-3 w-3" /> Web3 + AI for Computing Academia
            </Badge>
            <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl">
              The Trusted <span className="text-gradient">Decentralized Talent Network</span> for the Future of Computing
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
              ArthHire AI combines AI-powered faculty matching, blockchain credential verification, and
              community-driven culture intelligence — exclusively for Computer Science & IT academia.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button href="/marketplace" variant="gold" size="lg">
                Explore Faculty Roles <ArrowRight className="h-4 w-4" />
              </Button>
              <Button href="/dashboard/employer" variant="outline" size="lg">
                <Building2 className="h-4 w-4" /> Hire Faculty
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
              {disciplines.map((d) => (
                <Badge key={d} variant="outline">
                  {d}
                </Badge>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-4 sm:grid-cols-4">
            {stats.map((s) => (
              <Card key={s.label} className="p-5 text-center">
                <div className="font-display text-3xl font-bold text-gold">
                  {s.suffix ? `${s.value}${s.suffix}` : formatNumber(s.value)}
                </div>
                <div className="mt-1 text-xs text-muted-foreground">{s.label}</div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Modules */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <SectionHeading
          center
          eyebrow="The Platform"
          title="LinkedIn + Glassdoor + HigherEdJobs, reimagined on Web3"
          subtitle="Ten integrated modules spanning recruitment, trust, analytics, and governance."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => (
            <Card key={m.title} className="group p-6 transition-all hover:border-gold/40 hover:shadow-md">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-gold/15 text-gold transition-transform group-hover:scale-105">
                <m.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold">{m.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{m.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Featured jobs */}
      <section className="border-y bg-card/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Marketplace"
              title="Featured faculty opportunities"
              subtitle="AI-curated roles from the world's leading computing institutions."
            />
            <Button href="/marketplace" variant="outline" className="hidden shrink-0 sm:inline-flex">
              All roles <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {featured.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>
      </section>

      {/* How verification works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Decentralized Trust"
              title="Credentials you can verify, not just claim"
              subtitle="Every PhD, publication, patent, and grant is anchored on-chain and owned by the candidate in their academic identity wallet."
            />
            <ul className="mt-8 space-y-4">
              {[
                "Tamper-proof verification across Polygon, Ethereum & Hyperledger Fabric",
                "Credential NFTs portable across institutions and platforms",
                "Zero-knowledge proofs to verify without exposing documents",
                "On-chain reputation: Research, Teaching, Community & Hiring Transparency",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  <span className="text-sm text-muted-foreground">{t}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex gap-3">
              <Button href="/credentials" variant="gold">
                <Award className="h-4 w-4" /> View Credential Wallet
              </Button>
              <Button href="/governance" variant="outline">
                Explore Governance
              </Button>
            </div>
          </div>
          <Card className="relative overflow-hidden p-8">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold/10 blur-2xl" />
            <div className="space-y-4">
              {[
                { t: "PhD in Computer Science", i: "University of Toronto", c: "Polygon", s: "verified" },
                { t: "NeurIPS 2024 Publication", i: "Calibrated Uncertainty…", c: "Polygon", s: "verified" },
                { t: "NSERC Discovery Grant — $1.8M", i: "NSERC", c: "Ethereum", s: "verified" },
                { t: "Privacy-Preserving Distillation", i: "USPTO Patent", c: "Hyperledger", s: "minting" },
              ].map((cred) => (
                <div key={cred.t} className="flex items-center justify-between rounded-lg border bg-background/60 p-4">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{cred.t}</div>
                    <div className="truncate text-xs text-muted-foreground">{cred.i}</div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <Badge variant={cred.s === "verified" ? "success" : "gold"}>
                      {cred.s === "verified" ? <ShieldCheck className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                      {cred.s}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground">{cred.c}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>

      {/* Top institutions */}
      <section className="border-t bg-card/40">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <SectionHeading
            center
            eyebrow="Institutions"
            title="Trusted by the world's top computing programs"
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {topOrgs.map((o) => (
              <Link key={o.id} href={`/universities/${o.id}`}>
                <Card className="flex items-center gap-4 p-5 transition-all hover:border-gold/40">
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-lg font-display text-lg font-bold text-white"
                    style={{ backgroundColor: o.logoColor }}
                  >
                    {o.name.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-medium">{o.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {o.type} · #{o.ranking} · Culture {o.cultureScore}
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <Card className="relative overflow-hidden border-gold/30 p-10 text-center sm:p-16">
          <div className="absolute inset-0 bg-grid opacity-40" />
          <div className="absolute -left-20 top-1/2 h-60 w-60 -translate-y-1/2 rounded-full bg-gold/10 blur-3xl" />
          <div className="relative">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Build your verified academic identity today
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
              Join the decentralized network where credentials are provable, matches are explainable, and trust is on-chain.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button href="/dashboard/candidate" variant="gold" size="lg">
                Start as a Candidate <ArrowRight className="h-4 w-4" />
              </Button>
              <Button href="/career-coach" variant="outline" size="lg">
                <BrainCircuit className="h-4 w-4" /> Try the AI Career Coach
              </Button>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
