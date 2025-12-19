import { ethers } from 'ethers';
import { Product, Role, Stakeholder } from '../types';
import { CONTRACT_ABI, CONTRACT_ADDRESS, NETWORKS, NETWORK } from '../config/contract';
import toast from 'react-hot-toast';

export class ContractService {
  private contract: ethers.Contract | null = null;
  private signer: ethers.Signer | null = null;
  private provider: ethers.BrowserProvider | null = null;

  async initialize() {
    if (typeof window.ethereum === 'undefined') {
      throw new Error('MetaMask not installed');
    }

    this.provider = new ethers.BrowserProvider(window.ethereum);
    this.signer = await this.provider.getSigner();
    this.contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, this.signer);
    
    return this.contract;
  }

  async connectWallet(): Promise<{ address: string; role: Role }> {
    if (!this.contract) await this.initialize();
    
    // Request account access
    await window.ethereum.request({ method: 'eth_requestAccounts' });
    
    const address = await this.signer!.getAddress();
    
    // Check if user is the contract owner (admin)
    try {
      const owner = await this.contract!.owner();
      if (address.toLowerCase() === owner.toLowerCase()) {
        return { address, role: Role.Admin };
      }
    } catch (error) {
      console.log('Could not fetch owner, checking role normally');
    }
    
    // Get role from contract
    const roleNum = await this.contract!.myRole();
    
    return {
      address,
      role: Number(roleNum) as Role
    };
  }

  async getUserRole(address: string): Promise<Role> {
    if (!this.contract) await this.initialize();
    
    // Check if address is owner first
    try {
      const owner = await this.contract!.owner();
      if (address.toLowerCase() === owner.toLowerCase()) {
        return Role.Admin;
      }
    } catch (error) {
      console.log('Could not fetch owner');
    }
    
    const roleNum = await this.contract!.myRole();
    return Number(roleNum) as Role;
  }

  async createProduct(name: string): Promise<{ txHash: string; blockchainData: any }> {
    if (!this.contract) throw new Error('Contract not initialized');
    const tx = await this.contract.createProduct(name);
    const receipt = await tx.wait();
    
    // Get blockchain data
    const blockchainData = await this.getBlockchainData(receipt);
    this.displayBlockchainData('Product Created', blockchainData);
    
    return { txHash: tx.hash, blockchainData };
  }

  async getProduct(id: number): Promise<Product> {
    if (!this.contract) await this.initialize();
    const product = await this.contract!.viewProduct(id);
    
    return {
      id: Number(product.id),
      name: product.name,
      farmer: product.farmer,
      manufacturer: product.manufacturer,
      distributor: product.distributor,
      retailer: product.retailer,
      consumer: product.consumer,
      state: Number(product.state),
      createdAt: Number(product.createdAt)
    };
  }

  async transferToManufacturer(id: number, manufacturer: string): Promise<{ txHash: string; blockchainData: any }> {
    if (!this.contract) throw new Error('Contract not initialized');
    const tx = await this.contract.transferToManufacturer(id, manufacturer);
    const receipt = await tx.wait();
    
    const blockchainData = await this.getBlockchainData(receipt);
    this.displayBlockchainData('Transfer to Manufacturer', blockchainData);
    
    return { txHash: tx.hash, blockchainData };
  }

  async transferToDistributor(id: number, distributor: string): Promise<{ txHash: string; blockchainData: any }> {
    if (!this.contract) throw new Error('Contract not initialized');
    const tx = await this.contract.transferToDistributor(id, distributor);
    const receipt = await tx.wait();
    
    const blockchainData = await this.getBlockchainData(receipt);
    this.displayBlockchainData('Transfer to Distributor', blockchainData);
    
    return { txHash: tx.hash, blockchainData };
  }

  async transferToRetailer(id: number, retailer: string): Promise<{ txHash: string; blockchainData: any }> {
    if (!this.contract) throw new Error('Contract not initialized');
    const tx = await this.contract.transferToRetailer(id, retailer);
    const receipt = await tx.wait();
    
    const blockchainData = await this.getBlockchainData(receipt);
    this.displayBlockchainData('Transfer to Retailer', blockchainData);
    
    return { txHash: tx.hash, blockchainData };
  }

  async sellToConsumer(id: number, consumer: string): Promise<{ txHash: string; blockchainData: any }> {
    if (!this.contract) throw new Error('Contract not initialized');
    const tx = await this.contract.sellToConsumer(id, consumer);
    const receipt = await tx.wait();
    
    const blockchainData = await this.getBlockchainData(receipt);
    this.displayBlockchainData('Sell to Consumer', blockchainData);
    
    return { txHash: tx.hash, blockchainData };
  }

  async confirmDelivery(id: number): Promise<{ txHash: string; blockchainData: any }> {
    if (!this.contract) throw new Error('Contract not initialized');
    const tx = await this.contract.confirmDelivery(id);
    const receipt = await tx.wait();
    
    const blockchainData = await this.getBlockchainData(receipt);
    this.displayBlockchainData('Delivery Confirmed', blockchainData);
    
    return { txHash: tx.hash, blockchainData };
  }

  async registerStakeholder(address: string, name: string, role: Role): Promise<{ txHash: string; blockchainData: any }> {
    if (!this.contract) throw new Error('Contract not initialized');
    const tx = await this.contract.registerStakeholder(address, name, role);
    const receipt = await tx.wait();
    
    const blockchainData = await this.getBlockchainData(receipt);
    this.displayBlockchainData('Stakeholder Registered', blockchainData);
    
    return { txHash: tx.hash, blockchainData };
  }

  async getStakeholder(address: string): Promise<Stakeholder> {
    if (!this.contract) await this.initialize();
    const stakeholder = await this.contract!.stakeholders(address);
    
    return {
      addr: stakeholder.addr,
      name: stakeholder.name,
      role: Number(stakeholder.role) as Role
    };
  }

  // Get all products created by a farmer
  async getProductsByFarmer(farmerAddress: string): Promise<Product[]> {
    if (!this.contract) await this.initialize();
    const productIds = await this.contract!.getProductsByFarmer(farmerAddress);
    return this.fetchProductsByIds(productIds);
  }

  // Get products assigned to a manufacturer
  async getProductsByManufacturer(manufacturerAddress: string): Promise<Product[]> {
    if (!this.contract) await this.initialize();
    const productIds = await this.contract!.getProductsByManufacturer(manufacturerAddress);
    return this.fetchProductsByIds(productIds);
  }

  // Get products assigned to a distributor
  async getProductsByDistributor(distributorAddress: string): Promise<Product[]> {
    if (!this.contract) await this.initialize();
    const productIds = await this.contract!.getProductsByDistributor(distributorAddress);
    return this.fetchProductsByIds(productIds);
  }

  // Get products assigned to a retailer
  async getProductsByRetailer(retailerAddress: string): Promise<Product[]> {
    if (!this.contract) await this.initialize();
    const productIds = await this.contract!.getProductsByRetailer(retailerAddress);
    return this.fetchProductsByIds(productIds);
  }

  // Get products assigned to a consumer
  async getProductsByConsumer(consumerAddress: string): Promise<Product[]> {
    if (!this.contract) await this.initialize();
    const productIds = await this.contract!.getProductsByConsumer(consumerAddress);
    return this.fetchProductsByIds(productIds);
  }

  // Helper function to fetch multiple products by IDs
  private async fetchProductsByIds(productIds: any[]): Promise<Product[]> {
    const products: Product[] = [];
    
    for (const id of productIds) {
      try {
        const productId = Number(id);
        const product = await this.getProduct(productId);
        products.push(product);
      } catch (error) {
        console.error(`Error fetching product ${id}:`, error);
      }
    }
    
    return products;
  }

  // Get transaction receipt and details
  async getTransactionDetails(txHash: string) {
    if (!this.provider) await this.initialize();
    const receipt = await this.provider!.getTransactionReceipt(txHash);
    return receipt;
  }

  // Get current network info
  async getNetworkInfo() {
    if (!this.provider) await this.initialize();
    const network = await this.provider!.getNetwork();
    return {
      name: network.name,
      chainId: Number(network.chainId)
    };
  }

  // Get block explorer URL for transaction
  getBlockExplorerUrl(txHash: string): string {
    const networkConfig = NETWORKS[NETWORK as keyof typeof NETWORKS];
    return `${networkConfig.blockExplorer}/tx/${txHash}`;
  }

  // Get comprehensive blockchain data
  async getBlockchainData(receipt: any) {
    if (!this.provider) await this.initialize();
    
    const block = await this.provider!.getBlock(receipt.blockNumber);
    const transaction = await this.provider!.getTransaction(receipt.transactionHash);
    
    // Ensure all values are properly typed (convert BigInt to number if needed)
    return {
      nonce: Number(transaction!.nonce),
      timestamp: Number(block!.timestamp),
      currentHash: String(receipt.blockHash || ''),
      previousHash: String(block!.parentHash || ''),
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString()
    };
  }

  // Display blockchain data in console and toast
  displayBlockchainData(operation: string, data: any) {
    console.log(`\n🔗 BLOCKCHAIN DATA - ${operation.toUpperCase()}`);
    console.log('═'.repeat(50));
    console.log(`📊 Nonce: ${data.nonce}`);
    console.log(`⏰ Timestamp: ${data.timestamp} (${new Date(data.timestamp * 1000).toLocaleString()})`);
    console.log(`🔗 Current Hash: ${data.currentHash}`);
    console.log(`⬅️  Previous Hash: ${data.previousHash}`);
    console.log(`📦 Block Number: ${data.blockNumber}`);
    console.log(`⛽ Gas Used: ${data.gasUsed}`);
    console.log('═'.repeat(50));
    
    // Show toast with key blockchain data
    toast.success(
      `${operation} Complete!\nBlock: ${data.blockNumber} | Nonce: ${data.nonce}`,
      { duration: 5000 }
    );
  }
}

export const contractService = new ContractService();