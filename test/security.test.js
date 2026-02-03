const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Re-entrancy Security Exercise", function () {
  let VulnerableBank, vulnerableBank;
  let Attack, attack;
  let FixedBank, fixedBank;
  let owner, attacker;

  beforeEach(async function () {
    [owner, attacker] = await ethers.getSigners();
    
    // Deploy all contracts
    VulnerableBank = await ethers.getContractFactory("VulnerableBank");
    vulnerableBank = await VulnerableBank.deploy();
    
    Attack = await ethers.getContractFactory("Attack");
    attack = await Attack.deploy(await vulnerableBank.getAddress());
    
    FixedBank = await ethers.getContractFactory("FixedBank");
    fixedBank = await FixedBank.deploy();
  });

  describe("🚨 VULNERABLE VERSION", function () {
    it("Should demonstrate re-entrancy attack", async function () {
      // 1. Owner deposits 2 ETH
      await vulnerableBank.connect(owner).deposit({ value: ethers.parseEther("2") });
      
      console.log("💰 Initial bank balance:", ethers.formatEther(await ethers.provider.getBalance(await vulnerableBank.getAddress())), "ETH");
      
      // 2. Attacker deposits 0.1 ETH
      await attack.connect(attacker).attack({ value: ethers.parseEther("0.1") });
      
      // 3. Check results
      const finalBankBalance = await ethers.provider.getBalance(await vulnerableBank.getAddress());
      const attackerBalance = await ethers.provider.getBalance(await attack.getAddress());
      
      console.log("🎯 After attack - Bank balance:", ethers.formatEther(finalBankBalance), "ETH");
      console.log("🎯 After attack - Attacker balance:", ethers.formatEther(attackerBalance), "ETH");
      
      // ⚠️ VULNERABLE PROOF: Attacker stole more than they deposited
      expect(attackerBalance).to.be.greaterThan(ethers.parseEther("0.1"));
      console.log("✅ VULNERABILITY CONFIRMED: Attacker drained the bank!");
    });
  });

  describe("✅ FIXED VERSION", function () {
    it("Should prevent re-entrancy attack", async function () {
      // 1. Owner deposits 2 ETH to fixed bank
      await fixedBank.connect(owner).deposit({ value: ethers.parseEther("2") });
      
      console.log("\n🛡️ Testing Fixed Bank...");
      console.log("💰 Fixed bank balance:", ethers.formatEther(await ethers.provider.getBalance(await fixedBank.getAddress())), "ETH");
      
      // 2. Deploy attack against fixed bank
      const AttackFixed = await ethers.getContractFactory("Attack");
      const attackFixed = await AttackFixed.deploy(await fixedBank.getAddress());
      
      // 3. Try to attack - should fail
      try {
        await attackFixed.connect(attacker).attack({ value: ethers.parseEther("0.1") });
        console.log("❌ Attack should have failed!");
        expect.fail("Attack should have been prevented");
      } catch (error) {
        console.log("✅ SECURITY CONFIRMED: Attack prevented!");
        expect(error.message).to.include("revert");
      }
      
      // 4. Verify bank still has funds
      const finalBankBalance = await ethers.provider.getBalance(await fixedBank.getAddress());
      expect(finalBankBalance).to.be.closeTo(ethers.parseEther("2"), ethers.parseEther("0.01"));
      console.log("✅ Bank secured:", ethers.formatEther(finalBankBalance), "ETH remaining");
    });
  });
});