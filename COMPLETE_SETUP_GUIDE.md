# 🌾 AgriSupplyChain - Complete Setup Guide

## 📋 Prerequisites

Before starting, make sure you have:
- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **Git** - [Download here](https://git-scm.com/)
- **VSCode** - [Download here](https://code.visualstudio.com/)
- **MetaMask Browser Extension** - [Install here](https://metamask.io/)

## 🚀 Step 1: Project Setup in VSCode

### 1.1 Clone/Download the Project
```bash
# If you have the project as a zip file, extract it
# Or if it's in a repository:
git clone <your-repo-url>
cd agri-supply-chain-dapp
```

### 1.2 Open in VSCode
```bash
# Open the project in VSCode
code .
```

### 1.3 Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install Hardhat for smart contract deployment
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
```

## 🔧 Step 2: Environment Configuration

### 2.1 Create Environment Files
```bash
# Copy environment templates
cp .env.example .env
cp backend/.env.example backend/.env
```

### 2.2 Get Required API Keys and Accounts

#### A) Get Infura API Key (Free)
1. Go to [infura.io](https://infura.io/)
2. Sign up for free account
3. Create new project → Web3 API
4. Copy your **Project ID** (this is your API key)

#### B) Get MetaMask Private Key
1. Open MetaMask extension
2. Click account menu (top right)
3. Account Details → Export Private Key
4. Enter password → Copy private key
⚠️ **NEVER share this key publicly!**

#### C) Get Sepolia Test ETH (Free)
1. Switch MetaMask to Sepolia Test Network
2. Copy your wallet address
3. Go to [Sepolia Faucet](https://sepoliafaucet.com/)
4. Paste address → Request test ETH
5. Wait 1-2 minutes for ETH to arrive

### 2.3 Update Environment Variables

#### Frontend `.env` file:
```env
VITE_INFURA_API_KEY=your_infura_project_id_here
VITE_CONTRACT_ADDRESS=will_update_after_deployment
VITE_NETWORK=sepolia
```

#### Backend `backend/.env` file:
```env
INFURA_API_KEY=your_infura_project_id_here
PRIVATE_KEY=your_metamask_private_key_here
CONTRACT_ADDRESS=will_update_after_deployment
NETWORK=sepolia
PORT=3001
NODE_ENV=development
```

## 📄 Step 3: Deploy Smart Contract

### 3.1 Compile Contract
```bash
npx hardhat compile
```

### 3.2 Deploy to Sepolia Testnet
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

### 3.3 Copy Contract Address
After deployment, you'll see output like:
```
AgriSupplyChain deployed to: 0x1234567890123456789012345678901234567890
Contract verified on Etherscan: https://sepolia.etherscan.io/address/0x1234...
```

**Copy the contract address!**

### 3.4 Update Environment Files with Contract Address

Update both `.env` files:
```env
# Frontend .env
VITE_CONTRACT_ADDRESS=0x1234567890123456789012345678901234567890

# Backend backend/.env  
CONTRACT_ADDRESS=0x1234567890123456789012345678901234567890
```

## 🎯 Step 4: Start the Application

### 4.1 Start Both Frontend and Backend
```bash
# This starts both frontend and backend simultaneously
npm run dev
```

Or start them separately:
```bash
# Terminal 1 - Frontend
npm run dev:frontend

# Terminal 2 - Backend  
npm run dev:backend
```

### 4.2 Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/api/health

## 🔗 Step 5: Connect MetaMask and Test

### 5.1 Setup MetaMask
1. Make sure MetaMask is on **Sepolia Test Network**
2. Ensure you have test ETH in your account
3. Go to http://localhost:5173

### 5.2 Connect Wallet
1. Click "Connect Wallet" button
2. Approve MetaMask connection
3. You should see "Role: None" initially

### 5.3 Register as Admin (First Time Setup)
Since you deployed the contract, your address is automatically the admin. The app should detect this and redirect you to the Admin Dashboard.

### 5.4 Register Other Stakeholders
1. Go to Admin Dashboard
2. Click "Register Stakeholder"
3. Add addresses for different roles:
   - **Farmer**: Any test address
   - **Manufacturer**: Any test address  
   - **Distributor**: Any test address
   - **Retailer**: Any test address
   - **Consumer**: Any test address

### 5.5 Test the Full Workflow
1. **Switch to Farmer account** (use different MetaMask account or create new one)
2. **Create Product**: Add a product name
3. **Transfer to Manufacturer**: Enter manufacturer address
4. **Switch to Manufacturer account**: Process and transfer to distributor
5. **Continue the chain**: Distributor → Retailer → Consumer
6. **Test Product Tracker**: Enter product ID to see full journey

## 🛠️ Step 6: VSCode Extensions (Recommended)

Install these VSCode extensions for better development experience:
- **ES7+ React/Redux/React-Native snippets**
- **Tailwind CSS IntelliSense**
- **Auto Rename Tag**
- **Prettier - Code formatter**
- **Solidity** (for smart contract development)

## 📱 Step 7: Testing Different Roles

### Method 1: Multiple MetaMask Accounts
1. Create multiple accounts in MetaMask
2. Register each account with different roles
3. Switch between accounts to test different dashboards

### Method 2: Multiple Browser Profiles
1. Create different Chrome/Firefox profiles
2. Install MetaMask in each profile
3. Use different wallets for different roles

## 🔍 Step 8: Verify Everything Works

### ✅ Checklist:
- [ ] Frontend loads at http://localhost:5173
- [ ] Backend API responds at http://localhost:3001/api/health
- [ ] MetaMask connects successfully
- [ ] Contract address is correctly set in both .env files
- [ ] Admin can register stakeholders
- [ ] Farmers can create products
- [ ] Products can be transferred through the supply chain
- [ ] Product tracker shows correct information
- [ ] All role dashboards have unique themes and functionality

## 🚨 Troubleshooting

### Common Issues:

#### 1. "Contract not deployed" error
- Check contract address in .env files
- Verify contract was deployed successfully
- Ensure you're on the correct network (Sepolia)

#### 2. "Insufficient funds" error
- Get more Sepolia test ETH from faucet
- Wait for transactions to confirm before next action

#### 3. "Invalid private key" error
- Check private key format (64 characters, no 0x prefix)
- Ensure private key is from account with test ETH

#### 4. MetaMask connection issues
- Refresh page and try again
- Check if MetaMask is unlocked
- Ensure you're on Sepolia network

#### 5. Backend won't start
- Check all environment variables are set
- Verify Infura API key is correct
- Ensure port 3001 is not in use

### Getting Help:
- Check browser console for errors (F12)
- Check terminal output for error messages
- Verify all environment variables are correctly set
- Test contract functions directly on Etherscan

## 🎉 Success!

If everything is working:
- You should see beautiful role-based dashboards
- Wallet connection should work smoothly
- Products should move through the supply chain
- Product tracker should show real-time data
- All blockchain transactions should be confirmed

Your AgriSupplyChain DApp is now fully functional! 🌾

## 📚 Next Steps (Optional)

1. **Add Database**: Integrate MongoDB or Firebase for data persistence
2. **Deploy to Production**: Use services like Vercel, Netlify, or AWS
3. **Add More Features**: Implement additional supply chain features
4. **Mobile App**: Create React Native version
5. **Analytics**: Add dashboard analytics and reporting