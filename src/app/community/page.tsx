import { ArrowBigUp, MessageSquare, BadgeCheck, Flame, Megaphone } from "lucide-react";
import { threads, forumCategories } from "@/lib/data/community";
import { Badge, Button, Card, SectionHeading } from "@/components/ui";
import { timeAgo } from "@/lib/utils";

export const metadata = { title: "Community Forum — ArthHire AI" };

export default function CommunityPage() {
  const trending = [...threads].sort((a, b) => b.upvotes - a.upvotes).slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          eyebrow="Community"
          title="Faculty Discussion Forum"
          subtitle="Verified-faculty conversations on jobs, tenure, and research — with on-chain reputation."
        />
        <Button variant="gold">
          <Megaphone className="h-4 w-4" /> Start a discussion
        </Button>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[240px_1fr_300px]">
        {/* Categories */}
        <aside>
          <Card className="p-4">
            <h3 className="px-2 text-sm font-semibold">Categories</h3>
            <nav className="mt-2 space-y-1">
              <button className="w-full rounded-md bg-gold/10 px-3 py-2 text-left text-sm font-medium text-gold">
                All discussions
              </button>
              {forumCategories.map((c) => (
                <button
                  key={c}
                  className="w-full rounded-md px-3 py-2 text-left text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {c}
                </button>
              ))}
            </nav>
          </Card>
        </aside>

        {/* Threads */}
        <div className="space-y-4">
          {threads.map((t) => (
            <Card key={t.id} className="p-5 transition-all hover:border-gold/40">
              <div className="flex gap-4">
                <div className="flex flex-col items-center gap-1 rounded-lg border bg-muted/40 px-2 py-1.5">
                  <ArrowBigUp className="h-4 w-4 text-gold" />
                  <span className="text-sm font-bold">{t.upvotes}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="default">{t.category}</Badge>
                    {t.tags.slice(0, 2).map((tag) => (
                      <Badge key={tag} variant="muted">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold leading-snug hover:text-gold">
                    {t.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{t.excerpt}</p>
                  <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      {t.author}
                      {t.verified && <BadgeCheck className="h-3.5 w-3.5 text-gold" />}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3.5 w-3.5" /> {t.replies} replies
                    </span>
                    <span>{timeAgo(t.createdAt)}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Trending + reputation */}
        <aside className="space-y-6">
          <Card className="p-5">
            <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
              <Flame className="h-4 w-4 text-gold" /> Trending
            </h3>
            <div className="mt-3 space-y-3">
              {trending.map((t, i) => (
                <div key={t.id} className="flex gap-3">
                  <span className="text-lg font-bold text-muted-foreground">{i + 1}</span>
                  <div>
                    <div className="text-sm font-medium leading-snug hover:text-gold">{t.title}</div>
                    <div className="text-xs text-muted-foreground">{t.upvotes} upvotes</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="border-gold/30 p-5">
            <h3 className="font-display text-lg font-semibold">Earn Reputation</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Contributions earn on-chain Community Reputation. Verified faculty get a badge and higher
              ranking in discussions.
            </p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-gold" /> +5 per helpful answer
              </li>
              <li className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-gold" /> +20 for hosting an AMA
              </li>
              <li className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-gold" /> Verified-faculty badge
              </li>
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  );
}
