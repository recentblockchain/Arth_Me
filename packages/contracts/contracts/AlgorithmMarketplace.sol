// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title AlgorithmMarketplace
/// @notice An open marketplace for discovery/ranking algorithms. Authors list
///         algorithms (metadata on IPFS); users subscribe (paying the author),
///         making feed discovery customizable and contestable.
contract AlgorithmMarketplace {
    struct Listing {
        address author;
        string metadataCid; // IPFS CID of name/description/code reference
        uint256 price; // subscription price in wei (0 = free)
        uint256 subscribers;
        bool active;
    }

    uint256 public nextId = 1;
    mapping(uint256 => Listing) public listings;
    mapping(uint256 => mapping(address => bool)) public subscribed;

    event Listed(uint256 indexed id, address indexed author, string metadataCid, uint256 price);
    event Subscribed(uint256 indexed id, address indexed user);
    event Delisted(uint256 indexed id);

    error NotAuthor();
    error Inactive();
    error Underpaid();

    function list(string calldata metadataCid, uint256 price) external returns (uint256 id) {
        id = nextId++;
        listings[id] = Listing(msg.sender, metadataCid, price, 0, true);
        emit Listed(id, msg.sender, metadataCid, price);
    }

    function subscribe(uint256 id) external payable {
        Listing storage l = listings[id];
        if (!l.active) revert Inactive();
        if (msg.value < l.price) revert Underpaid();
        if (!subscribed[id][msg.sender]) {
            subscribed[id][msg.sender] = true;
            l.subscribers++;
        }
        if (msg.value > 0) {
            (bool ok, ) = l.author.call{value: msg.value}("");
            require(ok, "pay failed");
        }
        emit Subscribed(id, msg.sender);
    }

    function delist(uint256 id) external {
        if (listings[id].author != msg.sender) revert NotAuthor();
        listings[id].active = false;
        emit Delisted(id);
    }
}
