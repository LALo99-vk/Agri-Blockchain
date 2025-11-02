# ⚡ Quick Start Guide - AgriSupplyChain DApp

## 🚀 5-Minute Setup

### 1. Prerequisites Check
```bash
node --version  # Should be v18+
npm --version   # Should be 8+
```

### 2. Install Dependencies
```bash
npm install
cd backend && npm install && cd ..
```

### 3. Get API Key
- Go to [infura.io](https://infura.io/) → Sign up → Create project → Copy Project ID

### 4. Get Test ETH
- Install MetaMask → Switch to Sepolia → Get address
- Go to [sepoliafaucet.com](https://sepoliafaucet.com/) → Paste address → Get ETH

### 5. Setup Environment
```bash
# Copy templates
cp .env.example .env
cp backend/.env.example backend/.env

# Edit .env files with your values:
# VITE_INFURA_API_KEY=your_infura_project_id
# INFURA_API_KEY=your_infura_project_id  
# PRIVATE_KEY=your_metamask_private_key
```

### 6. Deploy Contract
```bash
npx hardhat run scripts/deploy.js --network sepolia
# Copy the contract address from output
```

### 7. Update Contract Address
```bash
# Add to both .env files:
# VITE_CONTRACT_ADDRESS=0x...
# CONTRACT_ADDRESS=0x...
```

### 8. Start Application
```bash
npm run dev
```

### 9. Open & Connect
- Go to http://localhost:5173
- Click "Connect Wallet"
- Start using the DApp!

## 🎯 Test Workflow
1. **Admin**: Register stakeholders
2. **Farmer**: Create products
3. **Manufacturer**: Process products  
4. **Distributor**: Ship to retailers
5. **Retailer**: Sell to consumers
6. **Consumer**: Confirm delivery
7. **Anyone**: Track products by ID

---
**Need detailed setup?** See `COMPLETE_SETUP_GUIDE.md`