// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title CreatorEquityPool
/// @notice Lets supporters invest in a creator and share the upside of their
///         growth. Shares are priced on a linear bonding curve; creator revenue
///         routed to the pool is distributed pro-rata to shareholders.
contract CreatorEquityPool {
    address public immutable creator;
    uint256 public basePrice; // wei per share at zero supply
    uint256 public slope; // wei price increase per share minted
    uint256 public totalShares;
    uint256 public revenuePerShareStored; // scaled by 1e18

    mapping(address => uint256) public shares;
    mapping(address => uint256) private _rewardDebt; // scaled by 1e18
    mapping(address => uint256) public pending;

    event SharesBought(address indexed buyer, uint256 shares, uint256 cost);
    event RevenueDeposited(uint256 amount);
    event Claimed(address indexed holder, uint256 amount);

    constructor(address _creator, uint256 _basePrice, uint256 _slope) {
        creator = _creator;
        basePrice = _basePrice;
        slope = _slope;
    }

    /// @notice Current marginal price for the next share.
    function price() public view returns (uint256) {
        return basePrice + slope * totalShares;
    }

    /// @notice Cost to buy `amount` shares along the bonding curve.
    function costToBuy(uint256 amount) public view returns (uint256) {
        if (amount == 0) return 0;
        // sum of arithmetic series of marginal prices
        uint256 start = basePrice + slope * totalShares;
        uint256 endTerm = slope * (amount - 1);
        return (amount * (2 * start + endTerm)) / 2;
    }

    function buy(uint256 amount) external payable {
        uint256 cost = costToBuy(amount);
        require(msg.value >= cost, "insufficient payment");
        _accrue(msg.sender);
        shares[msg.sender] += amount;
        totalShares += amount;
        _resetDebt(msg.sender);
        if (msg.value > cost) {
            (bool ok, ) = msg.sender.call{value: msg.value - cost}("");
            require(ok, "refund failed");
        }
        emit SharesBought(msg.sender, amount, cost);
    }

    /// @notice Creator (or anyone) deposits revenue to be shared with holders.
    function depositRevenue() external payable {
        require(totalShares > 0, "no shares");
        revenuePerShareStored += (msg.value * 1e18) / totalShares;
        emit RevenueDeposited(msg.value);
    }

    function claim() external {
        _accrue(msg.sender);
        uint256 amount = pending[msg.sender];
        pending[msg.sender] = 0;
        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "claim failed");
        emit Claimed(msg.sender, amount);
    }

    function _accrue(address holder) internal {
        uint256 accrued = (shares[holder] * (revenuePerShareStored - _rewardDebt[holder])) / 1e18;
        pending[holder] += accrued;
        _resetDebt(holder);
    }

    function _resetDebt(address holder) internal {
        _rewardDebt[holder] = revenuePerShareStored;
    }
}
