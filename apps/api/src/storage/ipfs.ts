import { createHash } from "node:crypto";
import { config } from "../config.js";

/**
 * IPFS adapter. Real deployments talk to a Kubo/Helia node at IPFS_API_URL; in
 * dev we derive a deterministic CIDv1-like identifier so the rest of the system
 * (feeds, posts, archival) behaves identically without a running daemon.
 */
export const ipfs = {
  async add(content: string | Buffer): Promise<string> {
    // TODO(prod): POST to `${config.storage.ipfsApi}/api/v0/add`.
    const hash = createHash("sha256")
      .update(typeof content === "string" ? content : content)
      .digest("hex");
    return "bafy" + hash.slice(0, 52);
  },

  gatewayUrl(cid: string): string {
    return `${config.storage.ipfsGateway}${cid}`;
  },
};
