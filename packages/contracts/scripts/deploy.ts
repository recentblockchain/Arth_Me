import { ethers } from "hardhat";

/**
 * Deploys the full Arth_Social on-chain module set to the configured L2 and
 * prints the addresses to drop into the API's .env.
 */
async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with", deployer.address);

  const DIDRegistry = await ethers.deployContract("ArthDIDRegistry");
  await DIDRegistry.waitForDeployment();

  const Reputation = await ethers.deployContract("ReputationGraph");
  await Reputation.waitForDeployment();

  const Streaming = await ethers.deployContract("StreamingPayments");
  await Streaming.waitForDeployment();

  const Marketplace = await ethers.deployContract("AlgorithmMarketplace");
  await Marketplace.waitForDeployment();

  const Governor = await ethers.deployContract("ArthGovernor", [
    await Reputation.getAddress(),
  ]);
  await Governor.waitForDeployment();

  console.log("\n# Paste into .env:");
  console.log("DID_REGISTRY_ADDRESS=" + (await DIDRegistry.getAddress()));
  console.log("REPUTATION_GRAPH_ADDRESS=" + (await Reputation.getAddress()));
  console.log("STREAMING_PAYMENTS_ADDRESS=" + (await Streaming.getAddress()));
  console.log("ALGORITHM_MARKETPLACE_ADDRESS=" + (await Marketplace.getAddress()));
  console.log("GOVERNOR_ADDRESS=" + (await Governor.getAddress()));
  console.log(
    "\nNote: CreatorEquityPool is deployed per-creator on demand via a factory.",
  );
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
