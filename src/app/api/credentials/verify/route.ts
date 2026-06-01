import { NextResponse } from "next/server";
import { verifyCredential, type Chain } from "@/lib/blockchain";

export const dynamic = "force-dynamic";

const CHAINS: Chain[] = ["Polygon", "Ethereum", "Hyperledger Fabric"];

// POST /api/credentials/verify  { credentialId: string, chain?: Chain }
// Returns an on-chain verification receipt for a credential NFT.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const credentialId = typeof body.credentialId === "string" ? body.credentialId : "";
  if (!credentialId) {
    return NextResponse.json({ error: "credentialId is required" }, { status: 400 });
  }
  const chain: Chain = CHAINS.includes(body.chain) ? body.chain : "Polygon";
  const receipt = verifyCredential({ credentialId, chain });
  return NextResponse.json(receipt);
}
