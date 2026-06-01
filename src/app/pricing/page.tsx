import { Check, Sparkles, Building2, User } from "lucide-react";
import { Badge, Button, Card, SectionHeading } from "@/components/ui";
import { cn } from "@/lib/utils";

export const metadata = { title: "Pricing — ArthHire AI" };

const tiers = [
  {
    name: "Free",
    icon: User,
    price: "$0",
    period: "forever",
    desc: "For candidates getting started.",
    features: [
      "Verified academic identity wallet",
      "5 applications / month",
      "Basic AI job matching",
      "Community forum access",
      "1 credential NFT",
    ],
    cta: "Get Started",
    variant: "outline" as const,
  },
  {
    name: "ArthHire Pro",
    icon: Sparkles,
    price: "$29",
    period: "/month",
    desc: "For serious faculty candidates.",
    features: [
      "Unlimited applications",
      "AI Career Coach (full access)",
      "Research impact forecasting",
      "Salary benchmarking",
      "Grant opportunity discovery",
      "Unlimited credential NFTs",
      "Priority match ranking",
    ],
    cta: "Upgrade to Pro",
    variant: "gold" as const,
    featured: true,
  },
  {
    name: "Enterprise",
    icon: Building2,
    price: "Custom",
    period: "for institutions",
    desc: "For universities & research labs.",
    features: [
      "Unlimited job postings",
      "Talent analytics dashboard",
      "Workforce planning",
      "Faculty retention prediction",
      "Diversity analytics",
      "Bulk posting & department branding",
      "Dedicated success manager",
    ],
    cta: "Contact Sales",
    variant: "outline" as const,
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <SectionHeading
        center
        eyebrow="Pricing"
        title="Plans for candidates and institutions"
        subtitle="Start free. Upgrade for AI coaching, analytics, and enterprise talent intelligence."
      />

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {tiers.map((t) => (
          <Card
            key={t.name}
            className={cn(
              "relative flex flex-col p-7",
              t.featured && "border-gold/50 shadow-lg ring-1 ring-gold/20"
            )}
          >
            {t.featured && (
              <Badge variant="gold" className="absolute -top-3 left-1/2 -translate-x-1/2">
                Most popular
              </Badge>
            )}
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-gold/15 text-gold">
              <t.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-display text-xl font-bold">{t.name}</h3>
            <p className="text-sm text-muted-foreground">{t.desc}</p>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="font-display text-4xl font-bold">{t.price}</span>
              <span className="text-sm text-muted-foreground">{t.period}</span>
            </div>
            <ul className="mt-6 flex-1 space-y-3">
              {t.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span className="text-muted-foreground">{f}</span>
                </li>
              ))}
            </ul>
            <Button variant={t.variant} className="mt-7 w-full" href="/dashboard/candidate">
              {t.cta}
            </Button>
          </Card>
        ))}
      </div>

      <p className="mt-10 text-center text-sm text-muted-foreground">
        Revenue model: university subscriptions · premium memberships · sponsored postings · research
        analytics · credential verification fees · enterprise talent intelligence.
      </p>
    </div>
  );
}
