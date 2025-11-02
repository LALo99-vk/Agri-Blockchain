import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { ethers } from 'ethers';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Contract configuration
const CONTRACT_ABI = [
  "function registerStakeholder(address _addr, string memory _name, uint8 _role) public",
  "function createProduct(string memory _name) public returns (uint256)",
  "function transferToManufacturer(uint256 _id, address _manufacturer) public",
  "function transferToDistributor(uint256 _id, address _distributor) public",
  "function transferToRetailer(uint256 _id, address _retailer) public",
  "function sellToConsumer(uint256 _id, address _consumer) public",
  "function confirmDelivery(uint256 _id) public",
  "function viewProduct(uint256 _id) public view returns (tuple(uint256 id, string name, address farmer, address manufacturer, address distributor, address retailer, address consumer, uint8 state, uint256 createdAt))",
  "function myRole() public view returns (uint8)",
  "function stakeholders(address) public view returns (tuple(address addr, string name, uint8 role))",
  "event StakeholderRegistered(address indexed addr, string name, uint8 role)",
  "event ProductCreated(uint256 indexed id, string name, address indexed farmer)",
  "event StateChanged(uint256 indexed id, uint8 newState, address indexed by)"
];

// Ethereum provider and contract setup
let provider, contract, wallet;

const initializeContract = async () => {
  try {
    // Set up provider based on network
    if (process.env.NETWORK === 'localhost') {
      provider = new ethers.JsonRpcProvider('http://localhost:8545');
    } else {
      provider = new ethers.InfuraProvider(process.env.NETWORK, process.env.INFURA_API_KEY);
    }

    // Set up wallet
    wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    
    // Initialize contract
    contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, CONTRACT_ABI, wallet);
    
    console.log('✅ Contract initialized successfully');
    console.log(`📡 Connected to ${process.env.NETWORK} network`);
    console.log(`📄 Contract address: ${process.env.CONTRACT_ADDRESS}`);
    
    // Set up event listeners
    setupEventListeners();
    
  } catch (error) {
    console.error('❌ Failed to initialize contract:', error);
  }
};

// Event listeners for smart contract events
const setupEventListeners = () => {
  if (!contract) return;
  
  // Listen for StakeholderRegistered events
  contract.on('StakeholderRegistered', (addr, name, role, event) => {
    console.log('📝 New Stakeholder Registered:', {
      address: addr,
      name: name,
      role: role,
      txHash: event.transactionHash,
      blockNumber: event.blockNumber
    });
  });

  // Listen for ProductCreated events
  contract.on('ProductCreated', (id, name, farmer, event) => {
    console.log('📦 New Product Created:', {
      id: id.toString(),
      name: name,
      farmer: farmer,
      txHash: event.transactionHash,
      blockNumber: event.blockNumber
    });
  });

  // Listen for StateChanged events
  contract.on('StateChanged', (id, newState, by, event) => {
    const states = ['Created', 'ToManufacturer', 'ToDistributor', 'ToRetailer', 'Sold', 'Delivered'];
    console.log('🔄 Product State Changed:', {
      productId: id.toString(),
      newState: states[newState] || 'Unknown',
      changedBy: by,
      txHash: event.transactionHash,
      blockNumber: event.blockNumber
    });
  });

  console.log('👂 Event listeners set up successfully');
};

// API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    network: process.env.NETWORK,
    contractAddress: process.env.CONTRACT_ADDRESS
  });
});

// Get role of an address
app.get('/api/role/:address', async (req, res) => {
  try {
    const { address } = req.params;
    if (!ethers.isAddress(address)) {
      return res.status(400).json({ error: 'Invalid address format' });
    }

    // Create a contract instance with the specific address as signer
    const userProvider = new ethers.JsonRpcProvider(process.env.NETWORK === 'localhost' ? 'http://localhost:8545' : `https://${process.env.NETWORK}.infura.io/v3/${process.env.INFURA_API_KEY}`);
    const userContract = new ethers.Contract(process.env.CONTRACT_ADDRESS, CONTRACT_ABI, userProvider);
    
    const role = await userContract.myRole();
    
    res.json({ 
      address,
      role: Number(role),
      roleName: ['None', 'Farmer', 'Manufacturer', 'Distributor', 'Retailer', 'Consumer', 'Admin'][Number(role)]
    });
  } catch (error) {
    console.error('Error fetching role:', error);
    res.status(500).json({ error: 'Failed to fetch role', details: error.message });
  }
});

// Create product
app.post('/api/product/create', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Product name is required' });
    }

    const tx = await contract.createProduct(name);
    const receipt = await tx.wait();
    
    // Get blockchain data
    const block = await provider.getBlock(receipt.blockNumber);
    const transaction = await provider.getTransaction(tx.hash);
    
    const blockchainData = {
      nonce: transaction.nonce,
      timestamp: block.timestamp,
      currentHash: receipt.blockHash,
      previousHash: block.parentHash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString()
    };
    
    // Log blockchain data
    console.log('\n🔗 BLOCKCHAIN DATA - PRODUCT CREATED');
    console.log('═'.repeat(50));
    console.log(`📊 Nonce: ${blockchainData.nonce}`);
    console.log(`⏰ Timestamp: ${blockchainData.timestamp}`);
    console.log(`🔗 Current Hash: ${blockchainData.currentHash}`);
    console.log(`⬅️  Previous Hash: ${blockchainData.previousHash}`);
    console.log(`📦 Block Number: ${blockchainData.blockNumber}`);
    console.log(`⛽ Gas Used: ${blockchainData.gasUsed}`);
    console.log('═'.repeat(50));
    
    res.json({
      success: true,
      transactionHash: tx.hash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString(),
      blockchainData
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to create product', details: error.message });
  }
});

// Get product details
app.get('/api/product/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const productId = parseInt(id);
    
    if (isNaN(productId)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    const product = await contract.viewProduct(productId);
    
    res.json({
      id: Number(product.id),
      name: product.name,
      farmer: product.farmer,
      manufacturer: product.manufacturer,
      distributor: product.distributor,
      retailer: product.retailer,
      consumer: product.consumer,
      state: Number(product.state),
      createdAt: Number(product.createdAt),
      stateName: ['Created', 'ToManufacturer', 'ToDistributor', 'ToRetailer', 'Sold', 'Delivered'][Number(product.state)]
    });
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Product not found', details: error.message });
  }
});

// Transfer product (dynamic handler for all transfer types)
app.post('/api/transfer', async (req, res) => {
  try {
    const { productId, toAddress, transferType } = req.body;
    
    if (!productId || !toAddress || !transferType) {
      return res.status(400).json({ error: 'Missing required fields: productId, toAddress, transferType' });
    }

    if (!ethers.isAddress(toAddress)) {
      return res.status(400).json({ error: 'Invalid address format' });
    }

    let tx;
    switch (transferType) {
      case 'manufacturer':
        tx = await contract.transferToManufacturer(productId, toAddress);
        break;
      case 'distributor':
        tx = await contract.transferToDistributor(productId, toAddress);
        break;
      case 'retailer':
        tx = await contract.transferToRetailer(productId, toAddress);
        break;
      case 'consumer':
        tx = await contract.sellToConsumer(productId, toAddress);
        break;
      default:
        return res.status(400).json({ error: 'Invalid transfer type' });
    }

    const receipt = await tx.wait();
    
    // Get blockchain data
    const block = await provider.getBlock(receipt.blockNumber);
    const transaction = await provider.getTransaction(tx.hash);
    
    const blockchainData = {
      nonce: transaction.nonce,
      timestamp: block.timestamp,
      currentHash: receipt.blockHash,
      previousHash: block.parentHash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString()
    };
    
    // Log blockchain data
    console.log(`\n🔗 BLOCKCHAIN DATA - TRANSFER TO ${transferType.toUpperCase()}`);
    console.log('═'.repeat(50));
    console.log(`📊 Nonce: ${blockchainData.nonce}`);
    console.log(`⏰ Timestamp: ${blockchainData.timestamp}`);
    console.log(`🔗 Current Hash: ${blockchainData.currentHash}`);
    console.log(`⬅️  Previous Hash: ${blockchainData.previousHash}`);
    console.log(`📦 Block Number: ${blockchainData.blockNumber}`);
    console.log(`⛽ Gas Used: ${blockchainData.gasUsed}`);
    console.log('═'.repeat(50));
    
    res.json({
      success: true,
      transactionHash: tx.hash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString(),
      transferType,
      blockchainData
    });
  } catch (error) {
    console.error('Error transferring product:', error);
    res.status(500).json({ error: 'Failed to transfer product', details: error.message });
  }
});

// Confirm delivery
app.post('/api/delivery/confirm', async (req, res) => {
  try {
    const { productId } = req.body;
    
    if (!productId) {
      return res.status(400).json({ error: 'Product ID is required' });
    }

    const tx = await contract.confirmDelivery(productId);
    const receipt = await tx.wait();
    
    res.json({
      success: true,
      transactionHash: tx.hash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString()
    });
  } catch (error) {
    console.error('Error confirming delivery:', error);
    res.status(500).json({ error: 'Failed to confirm delivery', details: error.message });
  }
});

// Register stakeholder
app.post('/api/stakeholder/register', async (req, res) => {
  try {
    const { address, name, role } = req.body;
    
    if (!address || !name || role === undefined) {
      return res.status(400).json({ error: 'Missing required fields: address, name, role' });
    }

    if (!ethers.isAddress(address)) {
      return res.status(400).json({ error: 'Invalid address format' });
    }

    const tx = await contract.registerStakeholder(address, name, role);
    const receipt = await tx.wait();
    
    res.json({
      success: true,
      transactionHash: tx.hash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString(),
      stakeholder: { address, name, role }
    });
  } catch (error) {
    console.error('Error registering stakeholder:', error);
    res.status(500).json({ error: 'Failed to register stakeholder', details: error.message });
  }
});

// Get current product state
app.get('/api/state/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const productId = parseInt(id);
    
    if (isNaN(productId)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }

    const product = await contract.viewProduct(productId);
    const states = ['Created', 'ToManufacturer', 'ToDistributor', 'ToRetailer', 'Sold', 'Delivered'];
    
    res.json({
      productId: Number(product.id),
      state: Number(product.state),
      stateName: states[Number(product.state)] || 'Unknown',
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching product state:', error);
    res.status(500).json({ error: 'Failed to fetch product state', details: error.message });
  }
});

// Get blockchain events (simplified version - in production you'd want pagination)
app.get('/api/events', async (req, res) => {
  try {
    const { limit = 10, offset = 0 } = req.query;
    
    // Get recent blocks to fetch events from
    const latestBlock = await provider.getBlockNumber();
    const fromBlock = Math.max(0, latestBlock - 1000); // Last 1000 blocks
    
    // Fetch events
    const productCreatedEvents = await contract.queryFilter('ProductCreated', fromBlock, latestBlock);
    const stateChangedEvents = await contract.queryFilter('StateChanged', fromBlock, latestBlock);
    const stakeholderEvents = await contract.queryFilter('StakeholderRegistered', fromBlock, latestBlock);
    
    // Combine and format events
    const allEvents = [
      ...productCreatedEvents.map(event => ({
        type: 'ProductCreated',
        data: {
          productId: event.args[0].toString(),
          name: event.args[1],
          farmer: event.args[2]
        },
        transactionHash: event.transactionHash,
        blockNumber: event.blockNumber,
        timestamp: new Date().toISOString() // In production, you'd get actual block timestamp
      })),
      ...stateChangedEvents.map(event => ({
        type: 'StateChanged',
        data: {
          productId: event.args[0].toString(),
          newState: event.args[1].toString(),
          changedBy: event.args[2]
        },
        transactionHash: event.transactionHash,
        blockNumber: event.blockNumber,
        timestamp: new Date().toISOString()
      })),
      ...stakeholderEvents.map(event => ({
        type: 'StakeholderRegistered',
        data: {
          address: event.args[0],
          name: event.args[1],
          role: event.args[2].toString()
        },
        transactionHash: event.transactionHash,
        blockNumber: event.blockNumber,
        timestamp: new Date().toISOString()
      }))
    ];
    
    // Sort by block number (most recent first) and apply pagination
    const sortedEvents = allEvents
      .sort((a, b) => b.blockNumber - a.blockNumber)
      .slice(Number(offset), Number(offset) + Number(limit));
    
    res.json({
      events: sortedEvents,
      total: allEvents.length,
      limit: Number(limit),
      offset: Number(offset)
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events', details: error.message });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error', details: error.message });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Initialize and start server
const startServer = async () => {
  await initializeContract();
  
  app.listen(PORT, () => {
    console.log(`🚀 AgriSupplyChain Backend Server running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📚 API endpoints:`);
    console.log(`   GET  /api/health - Health check`);
    console.log(`   GET  /api/role/:address - Get role of address`);
    console.log(`   POST /api/product/create - Create new product`);
    console.log(`   GET  /api/product/:id - Get product details`);
    console.log(`   POST /api/transfer - Transfer product`);
    console.log(`   POST /api/delivery/confirm - Confirm delivery`);
    console.log(`   POST /api/stakeholder/register - Register stakeholder`);
    console.log(`   GET  /api/state/:id - Get product state`);
    console.log(`   GET  /api/events - Get blockchain events`);
  });
};

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, shutting down gracefully...');
  process.exit(0);
});

// Start the server
startServer().catch(console.error);