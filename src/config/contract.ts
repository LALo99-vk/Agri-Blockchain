// Contract configuration and ABI
export const CONTRACT_ABI = [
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
  "function owner() public view returns (address)",
  "function getProductsByFarmer(address _farmer) public view returns (uint256[])",
  "function getProductsByManufacturer(address _manufacturer) public view returns (uint256[])",
  "function getProductsByDistributor(address _distributor) public view returns (uint256[])",
  "function getProductsByRetailer(address _retailer) public view returns (uint256[])",
  "function getProductsByConsumer(address _consumer) public view returns (uint256[])",
  "event StakeholderRegistered(address indexed addr, string name, uint8 role)",
  "event ProductCreated(uint256 indexed id, string name, address indexed farmer)",
  "event StateChanged(uint256 indexed id, uint8 newState, address indexed by)"
];

export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
export const NETWORK = import.meta.env.VITE_NETWORK || 'sepolia';
export const INFURA_API_KEY = import.meta.env.VITE_INFURA_API_KEY;

// Network configurations
export const NETWORKS = {
  sepolia: {
    name: 'Sepolia',
    chainId: 11155111,
    rpcUrl: `https://sepolia.infura.io/v3/${INFURA_API_KEY}`,
    blockExplorer: 'https://sepolia.etherscan.io'
  },
  mainnet: {
    name: 'Ethereum Mainnet',
    chainId: 1,
    rpcUrl: `https://mainnet.infura.io/v3/${INFURA_API_KEY}`,
    blockExplorer: 'https://etherscan.io'
  },
  localhost: {
    name: 'Localhost',
    chainId: 31337,
    rpcUrl: 'http://localhost:8545',
    blockExplorer: 'http://localhost:8545'
  }
};