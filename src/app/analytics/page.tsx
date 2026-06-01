import { BookOpen, Quote, Banknote, Network, TrendingUp, Building2 } from "lucide-react";
import { organizations } from "@/lib/data/organizations";
import { Card, SectionHeading, Badge } from "@/components/ui";
import { MultiLine, BarsChart, TrendArea } from "@/components/charts";
import { formatNumber } from "@/lib/utils";
import type { Discipline } from "@/lib/types";

export const metadata = { title: "Research Analytics — ArthHire AI" };

export default function AnalyticsPage() {
  const totalPubs = organizations.reduce((s, o) => s + o.research.publications, 0);
  const totalCites = organizations.reduce((s, o) => s + o.research.citations, 0);
  const totalGrants = organizations.reduce((s, o) => s + o.research.grantFunding, 0);
  const totalCollab = organizations.reduce((s, o) => s + o.research.activeGrants, 0);

  // Discipline distribution across institutions.
  const discMap = new Map<Discipline, number>();
  organizations.forEach((o) => o.disciplines.forEach((d) => discMap.set(d, (discMap.get(d) ?? 0) + 1)));
  const disciplineData = [...discMap.entries()]
    .map(([name, value]) => ({ name: name.replace(" Computing", ""), value }))
    .sort((a, b) => b.value - a.value);

  const fundingByOrg = [...organizations]
    .sort((a, b) => b.research.grantFunding - a.research.grantFunding)
    .slice(0, 6)
    .map((o) => ({ name: o.name.split(" ")[0], value: o.research.grantFunding }));

  const ecosystem = [2021, 2022, 2023, 2024, 2025, 2026].map((y, i) => ({
    year: String(y),
    Publications: 4200 + i * 1400,
    Citations: Math.round((280 + i * 95)),
    Collaborations: 120 + i * 48,
  }));

  const citationTrend = [2021, 2022, 2023, 2024, 2025, 2026].map((y, i) => ({
    year: String(y),
    value: Math.round((totalCites / 1000) * (0.6 + i * 0.1)),
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="Research Ecosystem"
        title="Network-Wide Research Analytics"
        subtitle="Publication impact, grant performance, and collaboration networks across the ArthHire institutional network."
      />

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={BookOpen} label="Total publications" value={formatNumber(totalPubs)} trend="+12.4%" />
        <Kpi icon={Quote} label="Total citations" value={formatNumber(totalCites)} trend="+8.7%" />
        <Kpi icon={Banknote} label="Grant funding" value={`$${totalGrants}M`} trend="+15.2%" />
        <Kpi icon={Network} label="Active collaborations" value={String(totalCollab)} trend="+21%" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <TrendingUp className="h-4 w-4 text-gold" /> Ecosystem growth
          </div>
          <div className="mt-4">
            <MultiLine
              data={ecosystem}
              keys={[
                { key: "Publications", color: "#c8a24a" },
                { key: "Citations", color: "#7c9cc8" },
                { key: "Collaborations", color: "#5fa88f" },
              ]}
            />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Quote className="h-4 w-4 text-gold" /> Citation index (K)
          </div>
          <div className="mt-4">
            <TrendArea data={citationTrend} />
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Network className="h-4 w-4 text-gold" /> Discipline distribution
          </div>
          <div className="mt-4">
            <BarsChart data={disciplineData} colorful />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Building2 className="h-4 w-4 text-gold" /> Grant funding by institution ($M)
          </div>
          <div className="mt-4">
            <BarsChart data={fundingByOrg} />
          </div>
        </Card>
      </div>

      {/* Collaboration knowledge map (lightweight SVG) */}
      <Card className="mt-5 p-6">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Network className="h-4 w-4 text-gold" /> Research collaboration network
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Knowledge map of co-authorship & grant collaborations across institutions.
        </p>
        <CollaborationGraph />
      </Card>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, trend }: { icon: typeof BookOpen; label: string; value: string; trend: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <Icon className="h-5 w-5 text-gold" />
        <Badge variant="success">{trend}</Badge>
      </div>
      <div className="mt-3 font-display text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </Card>
  );
}

function CollaborationGraph() {
  const nodes = organizations.slice(0, 8).map((o, i) => {
    const angle = (i / 8) * Math.PI * 2;
    return {
      id: o.id,
      label: o.name.split(" ")[0],
      x: 300 + Math.cos(angle) * 200,
      y: 170 + Math.sin(angle) * 120,
      color: o.logoColor,
      r: 10 + (o.research.activeGrants / 312) * 18,
    };
  });
  // connect each node to two neighbors + center hub
  const edges: [number, number][] = [];
  for (let i = 0; i < nodes.length; i++) {
    edges.push([i, (i + 1) % nodes.length]);
    edges.push([i, (i + 3) % nodes.length]);
  }
  return (
    <div className="mt-4 overflow-x-auto">
      <svg viewBox="0 0 600 340" className="h-[340px] w-full min-w-[560px]">
        {edges.map(([a, b], i) => (
          <line
            key={i}
            x1={nodes[a].x}
            y1={nodes[a].y}
            x2={nodes[b].x}
            y2={nodes[b].y}
            stroke="hsl(var(--border))"
            strokeWidth={1}
          />
        ))}
        {nodes.map((n) => (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r={n.r} fill={n.color} fillOpacity={0.85} />
            <text x={n.x} y={n.y + n.r + 14} textAnchor="middle" fontSize={11} fill="hsl(var(--muted-foreground))">
              {n.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
