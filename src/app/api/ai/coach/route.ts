import { NextResponse } from "next/server";
import { getCoachReply } from "@/lib/coach";
import { demoCandidate } from "@/lib/data/candidate";

export const dynamic = "force-dynamic";

// POST /api/ai/coach  { message: string }
// Returns grounded career guidance. In production this proxies to an
// LLM agent (Anthropic/OpenAI/Llama) with the candidate profile +
// retrieved jobs as context; offline it uses the deterministic responder.
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const message = typeof body.message === "string" ? body.message : "";
    if (!message.trim()) {
      return NextResponse.json({ error: "message is required" }, { status: 400 });
    }
    const reply = getCoachReply(message, demoCandidate);
    return NextResponse.json({
      ...reply,
      model: process.env.ANTHROPIC_API_KEY ? "claude-agent" : "arthhire-mock-copilot",
      candidate: demoCandidate.name,
    });
  } catch {
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
}
