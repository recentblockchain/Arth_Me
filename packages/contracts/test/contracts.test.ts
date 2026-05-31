import { expect } from "chai";
import { ethers } from "hardhat";

describe("Arth_Social on-chain modules", () => {
  it("registers a DID and a ZK commitment", async () => {
    const registry = await ethers.deployContract("ArthDIDRegistry");
    const did = "did:arth:42161:0xabc";
    const docHash = ethers.keccak256(ethers.toUtf8Bytes("doc"));
    await registry.register(did, docHash);
    const [, hash] = await registry.resolve(did);
    expect(hash).to.equal(docHash);

    const commitment = ethers.keccak256(ethers.toUtf8Bytes("proof"));
    await registry.setCommitment(did, "proof-of-humanity", commitment);
    expect(await registry.commitments(did, "proof-of-humanity")).to.equal(commitment);
  });

  it("computes weighted aggregate reputation", async () => {
    const rep = await ethers.deployContract("ReputationGraph");
    const [, subject] = await ethers.getSigners();
    await rep.attest(subject.address, 0, 1000); // creation
    await rep.attest(subject.address, 2, 1000); // governance
    expect(await rep.aggregate(subject.address)).to.be.greaterThan(0);
    expect(await rep.dimensionWeight(subject.address, 2)).to.equal(1000);
  });

  it("streams value per second", async () => {
    const streaming = await ethers.deployContract("StreamingPayments");
    const [payer, payee] = await ethers.getSigners();
    const rate = ethers.parseEther("0.0001");
    await streaming
      .connect(payer)
      .openStream(payee.address, rate, { value: ethers.parseEther("1") });
    // advance time
    await ethers.provider.send("evm_increaseTime", [10]);
    await ethers.provider.send("evm_mine", []);
    const bal = await streaming.balanceOf(1);
    expect(bal).to.be.greaterThan(0n);
  });

  it("runs reputation-weighted governance", async () => {
    const rep = await ethers.deployContract("ReputationGraph");
    const gov = await ethers.deployContract("ArthGovernor", [await rep.getAddress()]);
    const [proposer, voter] = await ethers.getSigners();
    await rep.attest(voter.address, 2, 800);
    await gov.connect(proposer).propose("ipfs://proposal");
    await gov.connect(voter).castVote(1, true);
    const core = await gov.proposalCore(1);
    expect(core.forVotes).to.equal(800n);
  });
});
