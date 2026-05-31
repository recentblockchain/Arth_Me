// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ReputationGraph} from "./ReputationGraph.sol";

/// @title ArthGovernor
/// @notice Invisible governance — DAO voting where weight is the voter's
///         *governance* reputation dimension (expertise-weighted), with support
///         for delegation. Off-chain AI simulation results are committed as a
///         hash so voters can verify the projection they were shown.
contract ArthGovernor {
    enum State { Pending, Active, Succeeded, Defeated, Executed }

    struct Proposal {
        address proposer;
        string descriptionCid; // IPFS CID of full proposal text
        bytes32 simulationHash; // commitment to the AI policy simulation
        uint256 forVotes;
        uint256 againstVotes;
        uint256 deadline;
        bool executed;
        mapping(address => bool) hasVoted;
    }

    ReputationGraph public immutable reputation;
    uint8 public constant GOV_DIMENSION = 2; // governance dimension index
    uint256 public votingPeriod = 3 days;
    uint256 public nextId = 1;

    mapping(uint256 => Proposal) private _proposals;
    mapping(address => address) public delegateOf; // delegator => delegate

    event ProposalCreated(uint256 indexed id, address indexed proposer, string descriptionCid);
    event SimulationCommitted(uint256 indexed id, bytes32 simulationHash);
    event VoteCast(uint256 indexed id, address indexed voter, bool support, uint256 weight);
    event Executed(uint256 indexed id);
    event Delegated(address indexed from, address indexed to);

    error AlreadyVoted();
    error VotingClosed();
    error NotProposer();

    constructor(ReputationGraph _reputation) {
        reputation = _reputation;
    }

    function propose(string calldata descriptionCid) external returns (uint256 id) {
        id = nextId++;
        Proposal storage p = _proposals[id];
        p.proposer = msg.sender;
        p.descriptionCid = descriptionCid;
        p.deadline = block.timestamp + votingPeriod;
        emit ProposalCreated(id, msg.sender, descriptionCid);
    }

    /// @notice Commit the AI policy-simulation result for transparency.
    function commitSimulation(uint256 id, bytes32 simulationHash) external {
        if (_proposals[id].proposer != msg.sender) revert NotProposer();
        _proposals[id].simulationHash = simulationHash;
        emit SimulationCommitted(id, simulationHash);
    }

    function delegate(address to) external {
        delegateOf[msg.sender] = to;
        emit Delegated(msg.sender, to);
    }

    /// @notice Voting weight = own governance reputation (delegated weight is
    ///         aggregated off-chain into attestations to keep voting O(1)).
    function votingWeight(address voter) public view returns (uint256) {
        return reputation.dimensionWeight(voter, GOV_DIMENSION);
    }

    function castVote(uint256 id, bool support) external {
        Proposal storage p = _proposals[id];
        if (block.timestamp > p.deadline) revert VotingClosed();
        if (p.hasVoted[msg.sender]) revert AlreadyVoted();
        uint256 weight = votingWeight(msg.sender);
        p.hasVoted[msg.sender] = true;
        if (support) p.forVotes += weight;
        else p.againstVotes += weight;
        emit VoteCast(id, msg.sender, support, weight);
    }

    function state(uint256 id) public view returns (State) {
        Proposal storage p = _proposals[id];
        if (p.executed) return State.Executed;
        if (block.timestamp <= p.deadline) return State.Active;
        return p.forVotes > p.againstVotes ? State.Succeeded : State.Defeated;
    }

    function execute(uint256 id) external {
        require(state(id) == State.Succeeded, "not succeeded");
        _proposals[id].executed = true;
        emit Executed(id);
    }

    function proposalCore(uint256 id)
        external
        view
        returns (
            address proposer,
            string memory descriptionCid,
            bytes32 simulationHash,
            uint256 forVotes,
            uint256 againstVotes,
            uint256 deadline
        )
    {
        Proposal storage p = _proposals[id];
        return (p.proposer, p.descriptionCid, p.simulationHash, p.forVotes, p.againstVotes, p.deadline);
    }
}
