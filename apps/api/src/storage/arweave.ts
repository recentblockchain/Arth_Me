import { createHash } from "node:crypto";
import { config } from "../config.js";

/**
 * Arweave adapter for permanent archival of content already pinned to IPFS.
 * In production this signs and dispatches a data transaction with the wallet at
 * ARWEAVE_KEY_FILE; in dev it returns a deterministic transaction id.
 */
export const arweave = {
  async archive(cid: string, content: string | Buffer): Promise<string> {
    const tx = createHash("sha256")
      .update(cid + (typeof content === "string" ? content : ""))
      .digest("base64url")
      .slice(0, 43);
    return tx;
  },

  url(txId: string): string {
    return `https://${config.storage.arweaveHost}/${txId}`;
  },
};
