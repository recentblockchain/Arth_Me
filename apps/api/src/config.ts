/** Centralized, env-driven configuration for the API gateway. */
export const config = {
  port: Number(process.env.API_PORT ?? 4000),
  host: process.env.API_HOST ?? "0.0.0.0",
  nodeEnv: process.env.NODE_ENV ?? "development",
  jwtSecret: process.env.JWT_SECRET ?? "dev-only-insecure-secret",
  corsOrigin: process.env.CORS_ORIGIN ?? "*",
  chain: {
    rpcUrl: process.env.L2_RPC_URL ?? "",
    chainId: Number(process.env.L2_CHAIN_ID ?? 42161),
    contracts: {
      didRegistry: process.env.DID_REGISTRY_ADDRESS ?? "",
      reputationGraph: process.env.REPUTATION_GRAPH_ADDRESS ?? "",
      streamingPayments: process.env.STREAMING_PAYMENTS_ADDRESS ?? "",
      creatorEquity: process.env.CREATOR_EQUITY_ADDRESS ?? "",
      governor: process.env.GOVERNOR_ADDRESS ?? "",
      algorithmMarketplace: process.env.ALGORITHM_MARKETPLACE_ADDRESS ?? "",
    },
  },
  storage: {
    ipfsApi: process.env.IPFS_API_URL ?? "http://127.0.0.1:5001",
    ipfsGateway: process.env.IPFS_GATEWAY_URL ?? "https://ipfs.io/ipfs/",
    arweaveHost: process.env.ARWEAVE_HOST ?? "arweave.net",
  },
  ai: {
    provider: process.env.AI_PROVIDER ?? "local",
    model: process.env.AI_MODEL ?? "arth-curator-edge-v1",
  },
} as const;
