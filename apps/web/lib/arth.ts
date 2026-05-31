"use client";
import { ArthClient } from "@arth-social/sdk";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/** Shared browser SDK instance. Token is restored from localStorage. */
export const arth = new ArthClient({ baseUrl: API_URL });

if (typeof window !== "undefined") {
  const saved = window.localStorage.getItem("arth_token");
  if (saved) arth.setToken(saved);
}

export function persistToken(token: string, did: string) {
  arth.setToken(token);
  window.localStorage.setItem("arth_token", token);
  window.localStorage.setItem("arth_did", did);
}

export function clearToken() {
  arth.setToken(undefined);
  window.localStorage.removeItem("arth_token");
  window.localStorage.removeItem("arth_did");
}

export function currentDid(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem("arth_did");
}

/** Format a wei-string into a short ETH value. */
export function fmtEth(wei: string | bigint, digits = 5): string {
  const v = Number(BigInt(wei || "0")) / 1e18;
  return v.toLocaleString(undefined, { maximumFractionDigits: digits });
}
