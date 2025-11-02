const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Starting AgriSupplyChain deployment...\n");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);
  
  // Check balance
  const balance = await deployer.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "ETH\n");

  // Deploy the contract
  console.log("📦 Deploying AgriSupplyChain contract...");
  const AgriSupplyChain = await ethers.getContractFactory("AgriSupplyChain");
  const agriSupplyChain = await AgriSupplyChain.deploy();
  
  // Wait for deployment
  await agriSupplyChain.waitForDeployment();
  const contractAddress = await agriSupplyChain.getAddress();
  
  console.log("✅ AgriSupplyChain deployed to:", contractAddress);
  
  // Get deployment transaction details
  const deploymentTx = agriSupplyChain.deploymentTransaction();
  if (deploymentTx) {
    console.log("📋 Deployment transaction hash:", deploymentTx.hash);
    
    // Wait for transaction receipt
    const receipt = await deploymentTx.wait();
    if (receipt) {
      console.log("⛽ Gas used:", receipt.gasUsed.toString());
      console.log("📦 Block number:", receipt.blockNumber);
      
      // Get block details for blockchain data
      const block = await deployer.provider.getBlock(receipt.blockNumber);
      if (block) {
        console.log("\n🔗 BLOCKCHAIN DATA - CONTRACT DEPLOYMENT");
        console.log("═".repeat(50));
        console.log("📊 Nonce:", deploymentTx.nonce);
        console.log("⏰ Timestamp:", block.timestamp, `(${new Date(block.timestamp * 1000).toLocaleString()})`);
        console.log("🔗 Current Hash:", receipt.blockHash);
        console.log("⬅️  Previous Hash:", block.parentHash);
        console.log("📦 Block Number:", receipt.blockNumber);
        console.log("⛽ Gas Used:", receipt.gasUsed.toString());
        console.log("═".repeat(50));
      }
    }
  }
  
  // Verify contract on Etherscan (if not localhost)
  const network = await ethers.provider.getNetwork();
  if (network.chainId !== 31337n) {
    console.log("\n🔍 Waiting for block confirmations...");
    await agriSupplyChain.waitForDeployment();
    
    console.log("📋 Contract verification info:");
    console.log("Contract Address:", contractAddress);
    console.log("Network:", network.name);
    console.log("Chain ID:", network.chainId.toString());
    
    if (network.chainId === 11155111n) {
      console.log("🔗 Etherscan URL:", `https://sepolia.etherscan.io/address/${contractAddress}`);
    } else if (network.chainId === 1n) {
      console.log("🔗 Etherscan URL:", `https://etherscan.io/address/${contractAddress}`);
    }
  }
  
  console.log("\n✅ Deployment completed successfully!");
  console.log("\n📋 Next steps:");
  console.log("1. Copy the contract address above");
  console.log("2. Update VITE_CONTRACT_ADDRESS in .env");
  console.log("3. Update CONTRACT_ADDRESS in backend/.env");
  console.log("4. Run 'npm run dev' to start the application");
  
  return contractAddress;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });