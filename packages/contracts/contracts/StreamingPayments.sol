// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title StreamingPayments
/// @notice Per-second streaming micropayments — the core of continuous, real-time
///         value flow. A payer deposits funds and opens a stream at a fixed rate
///         per second; the recipient can withdraw the accrued amount at any time.
contract StreamingPayments {
    struct Stream {
        address from;
        address to;
        uint256 ratePerSecond;
        uint256 startTime;
        uint256 stopTime; // 0 while active
        uint256 deposited;
        uint256 withdrawn;
    }

    uint256 public nextId = 1;
    mapping(uint256 => Stream) public streams;

    event StreamOpened(uint256 indexed id, address indexed from, address indexed to, uint256 ratePerSecond);
    event StreamStopped(uint256 indexed id, uint256 stopTime);
    event Withdrawn(uint256 indexed id, address indexed to, uint256 amount);
    event Topped(uint256 indexed id, uint256 amount);

    error NotPayer();
    error NotRecipient();
    error ZeroRate();
    error NoDeposit();
    error AlreadyStopped();

    function openStream(address to, uint256 ratePerSecond) external payable returns (uint256 id) {
        if (ratePerSecond == 0) revert ZeroRate();
        if (msg.value == 0) revert NoDeposit();
        id = nextId++;
        streams[id] = Stream({
            from: msg.sender,
            to: to,
            ratePerSecond: ratePerSecond,
            startTime: block.timestamp,
            stopTime: 0,
            deposited: msg.value,
            withdrawn: 0
        });
        emit StreamOpened(id, msg.sender, to, ratePerSecond);
    }

    function topUp(uint256 id) external payable {
        Stream storage s = streams[id];
        if (s.from != msg.sender) revert NotPayer();
        s.deposited += msg.value;
        emit Topped(id, msg.value);
    }

    /// @notice Value accrued to the recipient and not yet withdrawn (capped by deposit).
    function balanceOf(uint256 id) public view returns (uint256) {
        Stream storage s = streams[id];
        uint256 end = s.stopTime == 0 ? block.timestamp : s.stopTime;
        uint256 elapsed = end - s.startTime;
        uint256 owed = elapsed * s.ratePerSecond;
        if (owed > s.deposited) owed = s.deposited;
        return owed - s.withdrawn;
    }

    function withdraw(uint256 id) external {
        Stream storage s = streams[id];
        if (s.to != msg.sender) revert NotRecipient();
        uint256 amount = balanceOf(id);
        s.withdrawn += amount;
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "transfer failed");
        emit Withdrawn(id, msg.sender, amount);
    }

    /// @notice Stop the stream; remaining deposit (minus accrued) returns to payer.
    function stopStream(uint256 id) external {
        Stream storage s = streams[id];
        if (s.from != msg.sender) revert NotPayer();
        if (s.stopTime != 0) revert AlreadyStopped();
        s.stopTime = block.timestamp;
        uint256 owed = balanceOf(id) + s.withdrawn;
        uint256 refund = s.deposited - owed;
        if (refund > 0) {
            (bool success, ) = s.from.call{value: refund}("");
            require(success, "refund failed");
            s.deposited -= refund;
        }
        emit StreamStopped(id, block.timestamp);
    }
}
