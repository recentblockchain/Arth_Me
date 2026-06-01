"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, FileText, GraduationCap, Banknote, Award, BrainCircuit } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { cn } from "@/lib/utils";

interface Msg {
  role: "user" | "assistant";
  content: string;
  suggestions?: string[];
}

const starters = [
  { icon: FileText, label: "Review my CV", q: "Can you review my CV?" },
  { icon: BrainCircuit, label: "Research statement", q: "Help me draft my research statement" },
  { icon: GraduationCap, label: "Teaching statement", q: "Review my teaching statement" },
  { icon: Banknote, label: "Salary negotiation", q: "Give me salary negotiation advice" },
  { icon: Award, label: "Tenure prep", q: "Build me a tenure preparation plan" },
];

export default function CareerCoachPage() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi, I'm your ArthHire AI Career Copilot. I ground my advice in your verified profile — 47 publications, h-index 31, $3.4M in grants. How can I help you advance your academic career today?",
      suggestions: ["Review my CV", "Draft my research statement", "Salary negotiation advice"],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    const msg = text.trim();
    if (!msg || loading) return;
    setMessages((m) => [...m, { role: "user", content: msg }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg }),
      });
      const data = await res.json();
      setMessages((m) => [
        ...m,
        { role: "assistant", content: data.answer ?? "Sorry, something went wrong.", suggestions: data.suggestions },
      ]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "Network error — please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl gradient-gold">
          <Sparkles className="h-5 w-5 text-[#1a1505]" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold">AI Career Copilot</h1>
          <p className="text-sm text-muted-foreground">
            Powered by LLM agents · grounded in your verified profile
          </p>
        </div>
        <Badge variant="gold" className="ml-auto hidden sm:inline-flex">
          Pro
        </Badge>
      </div>

      <Card className="mt-6 flex h-[60vh] flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((m, i) => (
            <div key={i} className={cn("flex", m.role === "user" ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "border bg-muted/40"
                )}
              >
                <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                {m.suggestions && m.suggestions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {m.suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => send(s)}
                        className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-1 text-xs text-gold hover:bg-gold/20"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl border bg-muted/40 px-4 py-3">
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="h-2 w-2 animate-bounce rounded-full bg-gold"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t p-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your CV, grants, tenure, negotiation…"
              className="h-11 flex-1 rounded-lg border bg-background px-4 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            <Button type="submit" variant="gold" disabled={loading || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </Card>

      <div className="mt-4 flex flex-wrap gap-2">
        {starters.map((s) => (
          <button
            key={s.label}
            onClick={() => send(s.q)}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:border-gold/40 hover:bg-muted"
          >
            <s.icon className="h-4 w-4 text-gold" /> {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
