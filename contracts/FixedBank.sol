// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

// FIXED VERSION - SECURE
contract FixedBank {
    mapping(address => uint256) public balances;
    
    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }
    
    //  FIX: Checks-Effects-Interactions pattern
    function withdraw() public {
        uint256 amount = balances[msg.sender];
        require(amount > 0, "No balance");
        
        // 1. Update state FIRST
        balances[msg.sender] = 0;
        
        // 2. THEN make external call
        payable(msg.sender).transfer(amount);
    }
    
    function getBalance() public view returns (uint256) {
        return address(this).balance;
    }
    
    receive() external payable {}
}