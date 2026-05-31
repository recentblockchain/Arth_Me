// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title ReputationGraph
/// @notice Programmable, expertise-weighted reputation. Authorized attesters
///         (oracles aggregating on/off-chain signals) write per-dimension scores
///         that other modules (rewards, governance) read for weighting.
contract ReputationGraph {
    address public owner;

    /// dimension ids: 0=creation 1=curation 2=governance 3=reliability
    uint8 public constant DIMENSIONS = 4;

    /// account => dimension => score (0..1000)
    mapping(address => mapping(uint8 => uint16)) public scores;
    mapping(address => bool) public isAttester;

    /// default aggregate weights in basis points (sum = 10000)
    uint16[DIMENSIONS] public weightsBps = [3000, 2500, 2000, 2500];

    event Attested(address indexed subject, uint8 indexed dimension, uint16 score);
    event AttesterSet(address indexed attester, bool allowed);

    error NotOwner();
    error NotAttester();
    error BadDimension();
    error BadScore();

    constructor() {
        owner = msg.sender;
        isAttester[msg.sender] = true;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    function setAttester(address attester, bool allowed) external onlyOwner {
        isAttester[attester] = allowed;
        emit AttesterSet(attester, allowed);
    }

    function attest(address subject, uint8 dimension, uint16 score) external {
        if (!isAttester[msg.sender]) revert NotAttester();
        if (dimension >= DIMENSIONS) revert BadDimension();
        if (score > 1000) revert BadScore();
        scores[subject][dimension] = score;
        emit Attested(subject, dimension, score);
    }

    /// @notice Reputation weight for a single expertise dimension.
    function dimensionWeight(address subject, uint8 dimension)
        external
        view
        returns (uint16)
    {
        if (dimension >= DIMENSIONS) revert BadDimension();
        return scores[subject][dimension];
    }

    /// @notice Weighted aggregate reputation (0..1000).
    function aggregate(address subject) public view returns (uint256 agg) {
        for (uint8 d = 0; d < DIMENSIONS; d++) {
            agg += uint256(scores[subject][d]) * weightsBps[d];
        }
        agg /= 10000;
    }
}
