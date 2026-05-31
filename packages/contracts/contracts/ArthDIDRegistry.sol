// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title ArthDIDRegistry
/// @notice Anchors multi-chain DID documents and zero-knowledge proof
///         commitments for Arth_Social's unified identity layer. Only commitment
///         hashes touch the chain — the underlying proofs/data stay off-chain.
contract ArthDIDRegistry {
    struct DIDRecord {
        address controller;
        bytes32 docHash; // hash of the off-chain DID document
        uint64 updatedAt;
        bool exists;
    }

    /// did string => record
    mapping(string => DIDRecord) private _records;
    /// did => claim => zk commitment
    mapping(string => mapping(string => bytes32)) public commitments;

    event DIDRegistered(string indexed did, address indexed controller, bytes32 docHash);
    event DIDUpdated(string indexed did, bytes32 docHash);
    event ControllerRotated(string indexed did, address indexed newController);
    event CommitmentSet(string indexed did, string claim, bytes32 commitment);

    error NotController();
    error AlreadyRegistered();
    error UnknownDID();

    modifier onlyController(string calldata did) {
        if (_records[did].controller != msg.sender) revert NotController();
        _;
    }

    function register(string calldata did, bytes32 docHash) external {
        if (_records[did].exists) revert AlreadyRegistered();
        _records[did] = DIDRecord(msg.sender, docHash, uint64(block.timestamp), true);
        emit DIDRegistered(did, msg.sender, docHash);
    }

    function update(string calldata did, bytes32 docHash) external onlyController(did) {
        _records[did].docHash = docHash;
        _records[did].updatedAt = uint64(block.timestamp);
        emit DIDUpdated(did, docHash);
    }

    /// @notice Rotate the controlling key (wallet-agnostic key management).
    function rotateController(string calldata did, address newController)
        external
        onlyController(did)
    {
        _records[did].controller = newController;
        emit ControllerRotated(did, newController);
    }

    /// @notice Publish a ZK proof commitment for a claim (e.g. proof-of-humanity).
    function setCommitment(string calldata did, string calldata claim, bytes32 commitment)
        external
        onlyController(did)
    {
        commitments[did][claim] = commitment;
        emit CommitmentSet(did, claim, commitment);
    }

    function resolve(string calldata did)
        external
        view
        returns (address controller, bytes32 docHash, uint64 updatedAt)
    {
        DIDRecord storage r = _records[did];
        if (!r.exists) revert UnknownDID();
        return (r.controller, r.docHash, r.updatedAt);
    }
}
