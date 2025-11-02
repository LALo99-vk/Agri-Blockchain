# 📦 AgriSupplyChain - Installation & Setup Guide

## 🎯 Overview

**AgriSupplyChain** is a blockchain-based agricultural supply chain management system. This decentralized application (DApp) tracks agricultural products from farm to consumer using Ethereum smart contracts.

### Key Features:
- 🌾 **Product Tracking**: Track products through the entire supply chain
- 👥 **Role-Based Access**: Multiple stakeholder dashboards (Farmer, Manufacturer, Distributor, Retailer, Consumer, Admin)
- 🔒 **Blockchain Security**: Immutable transaction records on Ethereum
- 📱 **Modern UI**: Beautiful, responsive web interface

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed on your system:

### Required Software:

1. **Node.js** (Version 18 or higher)
   - Download: [https://nodejs.org/](https://nodejs.org/)
   - Verify installation: Open terminal and run `node --version` (should show v18.x.x or higher)
   - Verify npm: Run `npm --version` (should show 9.x.x or higher)

2. **Git** (Version control)
   - Download: [https://git-scm.com/](https://git-scm.com/)
   - Verify installation: Run `git --version`

3. **MetaMask Browser Extension** (For wallet connection)
   - Chrome: [https://chrome.google.com/webstore/detail/metamask](https://chrome.google.com/webstore/detail/metamask)
   - Firefox: [https://addons.mozilla.org/en-US/firefox/addon/ether-metamask](https://addons.mozilla.org/en-US/firefox/addon/ether-metamask)
   - Create a MetaMask account and save your recovery phrase securely

### Recommended:
- **VS Code** or any code editor
- **Chrome/Firefox** browser (for MetaMask support)

---

## 🚀 Installation Steps

### Step 1: Clone or Extract the Project

**Option A: If you have a Git repository URL:**
```bash
git clone <repository-url>
cd BlockchainProject
```

**Option B: If you have a ZIP file:**
1. Extract the ZIP file to your desired location
2. Open terminal and navigate to the extracted folder:
   ```bash
   cd /path/to/BlockchainProject
   ```

### Step 2: Install Frontend Dependencies

Open terminal in the project root directory and run:

```bash
npm install
```

⏱️ *This may take 2-5 minutes depending on your internet speed.*

### Step 3: Install Backend Dependencies

```bash
cd backend
npm install
cd ..
```

⏱️ *This may take 1-2 minutes.*

---

## ⚙️ Configuration

### Step 4: Create Environment Files

You need to create environment configuration files for both frontend and backend.

#### 4.1 Create Frontend Environment File

Create a file named `.env` in the root directory:

```bash
# On macOS/Linux
touch .env

# On Windows
type nul > .env
```

Open `.env` and add the following:

```env
VITE_INFURA_API_KEY=your_infura_api_key_here
VITE_CONTRACT_ADDRESS=your_contract_address_here
VITE_NETWORK=sepolia
```

#### 4.2 Create Backend Environment File

Create a file named `.env` in the `backend` directory:

```bash
# On macOS/Linux
touch backend/.env

# On Windows
type nul > backend\.env
```

Open `backend/.env` and add the following:

```env
INFURA_API_KEY=your_infura_api_key_here
PRIVATE_KEY=your_metamask_private_key_here
CONTRACT_ADDRESS=your_contract_address_here
NETWORK=sepolia
PORT=3001
NODE_ENV=development
```

### Step 5: Get Required API Keys and Credentials

#### 5.1 Get Infura API Key (Free)

1. Go to [https://infura.io/](https://infura.io/)
2. Click "Get Started" or "Sign Up"
3. Create a free account
4. After login, click "Create New Key"
5. Select "Web3 API" as the network
6. Name your project (e.g., "AgriSupplyChain")
7. Copy your **Project ID** (this is your API key)
8. Paste it in both `.env` files:
   - Replace `your_infura_api_key_here` in root `.env` (as `VITE_INFURA_API_KEY`)
   - Replace `your_infura_api_key_here` in `backend/.env` (as `INFURA_API_KEY`)

#### 5.2 Get MetaMask Private Key

⚠️ **IMPORTANT**: Keep your private key secure. Never share it publicly!

1. Open MetaMask browser extension
2. Click on your account icon (top right)
3. Select "Account Details"
4. Click "Export Private Key"
5. Enter your MetaMask password
6. Copy the private key
7. Paste it in `backend/.env`:
   - Replace `your_metamask_private_key_here` with your actual private key
   - Remove `0x` prefix if present (Hardhat will add it automatically)

#### 5.3 Get Test Ethereum (For Testing)

To interact with the smart contract, you'll need test ETH on Sepolia testnet:

1. Switch MetaMask to **Sepolia Test Network**:
   - Click network dropdown in MetaMask
   - Select "Sepolia test network" (if not visible, add it: Settings → Networks → Add Network)
2. Copy your wallet address (click on account name to copy)
3. Get free test ETH from a faucet:
   - [https://sepoliafaucet.com/](https://sepoliafaucet.com/)
   - [https://faucet.quicknode.com/ethereum/sepolia](https://faucet.quicknode.com/ethereum/sepolia)
   - Paste your address and request test ETH
   - Wait 1-2 minutes for ETH to arrive
   - You need at least 0.1 ETH for testing

---

## 📄 Smart Contract Deployment

### Step 6: Deploy the Smart Contract

Before running the application, you need to deploy the smart contract to the blockchain.

#### 6.1 Compile the Contract

```bash
npx hardhat compile
```

You should see: `✅ Compiled successfully`

#### 6.2 Deploy to Sepolia Testnet

```bash
npx hardhat run scripts/deploy.cjs --network sepolia
```

⏱️ *This may take 1-2 minutes.*

After deployment, you'll see output like:
```
✅ AgriSupplyChain deployed to: 0x1234567890123456789012345678901234567890
```

#### 6.3 Update Environment Files with Contract Address

Copy the contract address from the deployment output and update both `.env` files:

**Root `.env`:**
```env
VITE_CONTRACT_ADDRESS=0x1234567890123456789012345678901234567890
```

**`backend/.env`:**
```env
CONTRACT_ADDRESS=0x1234567890123456789012345678901234567890
```

---

## ▶️ Running the Application

### Step 7: Start the Application

#### Option A: Start Both Frontend and Backend Together

From the project root directory:

```bash
npm run dev
```

This will start:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

#### Option B: Start Separately (Recommended for debugging)

**Terminal 1 - Frontend:**
```bash
npm run dev:frontend
```

**Terminal 2 - Backend:**
```bash
npm run dev:backend
```

### Step 8: Access the Application

1. Open your browser and go to: **http://localhost:5173**
2. You should see the landing page

### Step 9: Connect MetaMask Wallet

1. Click the **"Connect Wallet"** button
2. MetaMask will pop up asking for permission
3. Click **"Connect"** or **"Next"** → **"Connect"**
4. Your wallet should now be connected

⚠️ **Important**: Make sure MetaMask is on the **Sepolia Test Network** before connecting!

---

## 🎮 Using the Application

### First Time Setup

1. **Deployer Account**: The account that deployed the contract is automatically the **Admin**
2. After connecting, you should be redirected to the **Admin Dashboard**

### Register Stakeholders

To test the full supply chain, you need to register different roles:

1. Go to **Admin Dashboard**
2. Click **"Register Stakeholder"**
3. Enter an Ethereum address and select a role:
   - **Farmer**: Creates products
   - **Manufacturer**: Processes products
   - **Distributor**: Manages logistics
   - **Retailer**: Sells to consumers
   - **Consumer**: Receives products
4. Click **"Register"** and confirm the transaction in MetaMask

### Test Different Roles

You can use multiple MetaMask accounts to test different roles:

1. Create additional accounts in MetaMask
2. Register each account with a different role (using Admin account)
3. Switch between accounts in MetaMask
4. The dashboard will automatically change based on your role

### Product Workflow

1. **Farmer**: Creates a product
2. **Farmer**: Transfers product to Manufacturer
3. **Manufacturer**: Processes and transfers to Distributor
4. **Distributor**: Delivers to Retailer
5. **Retailer**: Sells to Consumer
6. **Consumer**: Confirms delivery

### Track Products

- Use the **Product Tracker** page to search for any product by ID
- View the complete journey of a product from creation to delivery
- Generate QR codes for easy mobile tracking

---

## ✅ Verification Checklist

After installation, verify everything works:

- [ ] Node.js and npm are installed and working
- [ ] All dependencies installed successfully (`npm install` completed)
- [ ] Environment files (`.env`) created and filled correctly
- [ ] Infura API key obtained and added
- [ ] MetaMask private key added to backend `.env`
- [ ] Smart contract deployed successfully
- [ ] Contract address updated in both `.env` files
- [ ] Frontend loads at http://localhost:5173
- [ ] Backend API responds at http://localhost:3001/api/health
- [ ] MetaMask connects successfully
- [ ] Can register stakeholders (Admin role)
- [ ] Can create products (Farmer role)
- [ ] Products can be transferred through the chain

---

## 🐛 Troubleshooting

### Common Issues and Solutions

#### Issue 1: "Cannot find module" error
**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
cd backend
rm -rf node_modules package-lock.json
npm install
cd ..
```

#### Issue 2: "Contract not deployed" or "Invalid contract address"
**Solutions:**
- Verify contract was deployed successfully
- Check contract address in both `.env` files matches exactly
- Ensure no extra spaces in the address
- Make sure you're on the Sepolia network in MetaMask

#### Issue 3: "Insufficient funds" error
**Solutions:**
- Get more Sepolia test ETH from a faucet
- Wait for previous transactions to confirm
- Check your MetaMask balance

#### Issue 4: "Invalid private key" error
**Solutions:**
- Ensure private key is 64 characters (without 0x prefix)
- Remove any spaces or newlines
- Verify you're using the correct account's private key
- Make sure the account has test ETH

#### Issue 5: MetaMask connection issues
**Solutions:**
- Refresh the browser page
- Check if MetaMask is unlocked
- Ensure you're on Sepolia Test Network
- Try disconnecting and reconnecting
- Clear browser cache

#### Issue 6: Backend won't start
**Solutions:**
- Check all environment variables in `backend/.env` are set
- Verify Infura API key is correct
- Ensure port 3001 is not in use (change PORT in `.env` if needed)
- Check terminal for specific error messages

#### Issue 7: Frontend won't connect to backend
**Solutions:**
- Ensure backend is running (check terminal)
- Verify backend is on port 3001 (or your configured port)
- Check browser console for CORS errors
- Verify backend `.env` has correct network and contract address

#### Issue 8: Smart contract deployment fails
**Solutions:**
- Ensure you have test ETH in your MetaMask account
- Verify Infura API key is correct in `hardhat.config.cjs`
- Check private key is correct in environment
- Try deploying again after a few minutes

### Getting More Help

If you encounter issues not listed here:

1. **Check Browser Console**:
   - Press `F12` or `Right-click → Inspect`
   - Go to "Console" tab
   - Look for red error messages

2. **Check Terminal Output**:
   - Look for error messages in both frontend and backend terminals
   - Copy error messages for reference

3. **Verify Configuration**:
   - Double-check all environment variables
   - Ensure all addresses are correct (no typos)
   - Verify network settings

4. **Network Issues**:
   - Check your internet connection
   - Verify Infura API key is active
   - Try switching networks (Sepolia → localhost if using Ganache)

---

## 📁 Project Structure

Understanding the project structure:

```
BlockchainProject/
├── src/                    # Frontend React application
│   ├── components/         # React components
│   ├── pages/             # Page components
│   ├── hooks/             # Custom React hooks
│   └── config/            # Configuration files
├── backend/               # Node.js backend server
│   ├── server.js          # Main server file
│   └── package.json       # Backend dependencies
├── contracts/             # Smart contracts
│   └── AgriSupplyChain.sol
├── scripts/               # Deployment scripts
│   └── deploy.cjs
├── hardhat.config.cjs     # Hardhat configuration
├── package.json           # Frontend dependencies
├── .env                   # Frontend environment variables (create this)
└── backend/.env           # Backend environment variables (create this)
```

---

## 🎓 Next Steps

After successful installation:

1. **Explore the Dashboards**: Try out each role's dashboard
2. **Test Full Workflow**: Create a product and trace it through the entire supply chain
3. **Read the Code**: Explore the source code to understand how it works
4. **Customize**: Modify styles, add features, or integrate with databases
5. **Deploy to Production**: When ready, deploy to Ethereum mainnet (requires real ETH)

---

## 📞 Support

For technical support or questions:

- Check the main `README.md` for project overview
- Review `COMPLETE_SETUP_GUIDE.md` for detailed developer setup
- Check browser console and terminal logs for specific errors
- Verify all prerequisites are installed correctly

---

## 📝 Quick Reference Commands

```bash
# Install dependencies
npm install
cd backend && npm install && cd ..

# Compile contract
npx hardhat compile

# Deploy contract
npx hardhat run scripts/deploy.cjs --network sepolia

# Start everything
npm run dev

# Start frontend only
npm run dev:frontend

# Start backend only
npm run dev:backend

# Build for production
npm run build
```

---

## ⚠️ Important Notes

1. **Test Network Only**: This setup uses Sepolia testnet. Real ETH is not used.
2. **Private Key Security**: Never commit `.env` files to version control. They contain sensitive information.
3. **Network Costs**: Testnet transactions are free, but mainnet deployments require real ETH.
4. **Backup**: Always backup your MetaMask recovery phrase and private keys securely.

---

**🎉 Congratulations! Your AgriSupplyChain DApp should now be running successfully!**

For any issues, refer to the Troubleshooting section above or check the project documentation.

