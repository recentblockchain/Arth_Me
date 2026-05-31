import express from "express";
import cors from "cors";
import morgan from "morgan";
import { config } from "./config.js";
import { chain } from "./chain/index.js";
import { identityRouter } from "./services/identity.js";
import { reputationRouter } from "./services/reputation.js";
import { contentRouter } from "./services/content.js";
import { monetizationRouter } from "./services/monetization.js";
import { aiAgentRouter } from "./services/aiAgent.js";
import { governanceRouter } from "./services/governance.js";
import { messagingRouter } from "./services/messaging.js";

/**
 * API gateway — mounts each independently-deployable microservice under a
 * stable, versioned path. In production these routers move behind their own
 * services; the gateway shape (and the SDK) stays identical.
 */
export function createServer() {
  const app = express();
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: "2mb" }));
  if (config.nodeEnv !== "test") app.use(morgan("dev"));

  app.get("/health", (_req, res) => {
    res.json({
      ok: true,
      service: "arth-social-gateway",
      chain: { configured: chain.configured, chainId: config.chain.chainId },
      time: new Date().toISOString(),
    });
  });

  app.get("/", (_req, res) => {
    res.json({
      name: "Arth_Social API",
      version: "0.1.0",
      maintainer: "Blockchain Data Intelligence Lab",
      services: [
        "identity",
        "reputation",
        "content",
        "monetization",
        "ai",
        "governance",
        "messaging",
      ],
      docs: "/docs/ARCHITECTURE.md",
    });
  });

  const v1 = express.Router();
  v1.use("/identity", identityRouter);
  v1.use("/reputation", reputationRouter);
  v1.use("/content", contentRouter);
  v1.use("/monetization", monetizationRouter);
  v1.use("/ai", aiAgentRouter);
  v1.use("/governance", governanceRouter);
  v1.use("/messaging", messagingRouter);
  app.use("/v1", v1);

  return app;
}
