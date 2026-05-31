import { createServer } from "./server.js";
import { config } from "./config.js";
import { startStreamTicker } from "./services/monetization.js";

const app = createServer();
const ticker = startStreamTicker();

const server = app.listen(config.port, config.host, () => {
  console.log(
    `\n  Arth_Social gateway ready` +
      `\n  → http://${config.host}:${config.port}` +
      `\n  → env: ${config.nodeEnv} · chain ${config.chain.chainId}` +
      `\n  Blockchain Data Intelligence Lab\n`,
  );
});

function shutdown() {
  clearInterval(ticker);
  server.close(() => process.exit(0));
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
