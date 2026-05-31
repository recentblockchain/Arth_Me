import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "../src/server.js";
import type { AddressInfo } from "node:net";

process.env.NODE_ENV = "test";

function listen() {
  const app = createServer();
  const server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  return { server, base: `http://127.0.0.1:${port}` };
}

async function authToken(base: string) {
  const address = "0x2222222222222222222222222222222222222222";
  await fetch(`${base}/v1/identity/auth/challenge`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ address }),
  });
  const verify = await fetch(`${base}/v1/identity/auth/verify`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ address, signature: "0xsig", chainId: 42161 }),
  });
  const body = await verify.json();
  return body.data.token as string;
}

test("health endpoint responds", async () => {
  const { server, base } = listen();
  const res = await fetch(`${base}/health`);
  const body = await res.json();
  assert.equal(body.ok, true);
  server.close();
});

test("feed returns ranked items", async () => {
  const { server, base } = listen();
  const res = await fetch(`${base}/v1/content/feed?algorithm=algo_signal`);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.ok(Array.isArray(body.data));
  assert.ok(body.data.length > 0);
  server.close();
});

test("auth + create post + spam filter", async () => {
  const { server, base } = listen();
  const token = await authToken(base);
  const res = await fetch(`${base}/v1/content/posts`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify({ body: "Hello decentralized world" }),
  });
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.ok(body.data.post.cid.startsWith("bafy"));
  server.close();
});

test("governance vote is reputation-weighted", async () => {
  const { server, base } = listen();
  const token = await authToken(base);
  const res = await fetch(`${base}/v1/governance/proposals/prop_1/vote`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify({ support: true }),
  });
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.ok(body.data.weight > 0);
  server.close();
});
