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
    const txHash = tx.hash; // Get hash before waiting
    
    // Wait for transaction confirmation
    let receipt;
    try {
      receipt = await tx.wait();
    } catch (error: any) {
      console.error('Transaction wait error:', error);
      // Transaction might have failed, but we still have the hash
      throw new Error(`Transaction failed: ${error.message || 'Unknown error'}`);
    }
    
    // Validate receipt - be more lenient with validation
    if (!receipt) {
      console.warn('Receipt is null, using fallback data');
      const fallbackData = {
        nonce: 0,
        timestamp: Math.floor(Date.now() / 1000),
        currentHash: txHash,
        previousHash: '',
        blockNumber: 0,
        gasUsed: '0'
      };
      return { txHash, blockchainData: fallbackData };
    }
    
    // Get blockchain data with error handling
    let blockchainData;
    try {
      blockchainData = await this.getBlockchainData(receipt);
      this.displayBlockchainData('Product Created', blockchainData);
    } catch (error: any) {
      console.error('Error getting blockchain data:', error);
      // Return fallback data if blockchain data fetch fails
      blockchainData = {
        nonce: 0,
        timestamp: Math.floor(Date.now() / 1000),
        currentHash: receipt.blockHash || receipt.hash || txHash || '',
        previousHash: '',
        blockNumber: receipt.blockNumber || 0,
        gasUsed: receipt.gasUsed?.toString() || '0'
      };
    }
    
    return { txHash, blockchainData };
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
    const txHash = tx.hash;
    
    let receipt;
    try {
      receipt = await tx.wait();
    } catch (error: any) {
      throw new Error(`Transaction failed: ${error.message || 'Unknown error'}`);
    }
    
    let blockchainData;
    try {
      blockchainData = await this.getBlockchainData(receipt);
      this.displayBlockchainData('Transfer to Manufacturer', blockchainData);
    } catch (error: any) {
      console.error('Error getting blockchain data:', error);
      blockchainData = {
        nonce: 0,
        timestamp: Math.floor(Date.now() / 1000),
        currentHash: receipt?.blockHash || receipt?.hash || txHash || '',
        previousHash: '',
        blockNumber: receipt?.blockNumber || 0,
        gasUsed: receipt?.gasUsed?.toString() || '0'
      };
    }
    
    return { txHash, blockchainData };
  }

  async transferToDistributor(id: number, distributor: string): Promise<{ txHash: string; blockchainData: any }> {
    if (!this.contract) throw new Error('Contract not initialized');
    const tx = await this.contract.transferToDistributor(id, distributor);
    const txHash = tx.hash;
    
    let receipt;
    try {
      receipt = await tx.wait();
    } catch (error: any) {
      throw new Error(`Transaction failed: ${error.message || 'Unknown error'}`);
    }
    
    let blockchainData;
    try {
      blockchainData = await this.getBlockchainData(receipt);
      this.displayBlockchainData('Transfer to Distributor', blockchainData);
    } catch (error: any) {
      console.error('Error getting blockchain data:', error);
      blockchainData = {
        nonce: 0,
        timestamp: Math.floor(Date.now() / 1000),
        currentHash: receipt?.blockHash || receipt?.hash || txHash || '',
        previousHash: '',
        blockNumber: receipt?.blockNumber || 0,
        gasUsed: receipt?.gasUsed?.toString() || '0'
      };
    }
    
    return { txHash, blockchainData };
  }

  async transferToRetailer(id: number, retailer: string): Promise<{ txHash: string; blockchainData: any }> {
    if (!this.contract) throw new Error('Contract not initialized');
    const tx = await this.contract.transferToRetailer(id, retailer);
    const txHash = tx.hash;
    
    let receipt;
    try {
      receipt = await tx.wait();
    } catch (error: any) {
      throw new Error(`Transaction failed: ${error.message || 'Unknown error'}`);
    }
    
    let blockchainData;
    try {
      blockchainData = await this.getBlockchainData(receipt);
      this.displayBlockchainData('Transfer to Retailer', blockchainData);
    } catch (error: any) {
      console.error('Error getting blockchain data:', error);
      blockchainData = {
        nonce: 0,
        timestamp: Math.floor(Date.now() / 1000),
        currentHash: receipt?.blockHash || receipt?.hash || txHash || '',
        previousHash: '',
        blockNumber: receipt?.blockNumber || 0,
        gasUsed: receipt?.gasUsed?.toString() || '0'
      };
    }
    
    return { txHash, blockchainData };
  }

  async sellToConsumer(id: number, consumer: string): Promise<{ txHash: string; blockchainData: any }> {
    if (!this.contract) throw new Error('Contract not initialized');
    const tx = await this.contract.sellToConsumer(id, consumer);
    const txHash = tx.hash;
    
    let receipt;
    try {
      receipt = await tx.wait();
    } catch (error: any) {
      throw new Error(`Transaction failed: ${error.message || 'Unknown error'}`);
    }
    
    let blockchainData;
    try {
      blockchainData = await this.getBlockchainData(receipt);
      this.displayBlockchainData('Sell to Consumer', blockchainData);
    } catch (error: any) {
      console.error('Error getting blockchain data:', error);
      blockchainData = {
        nonce: 0,
        timestamp: Math.floor(Date.now() / 1000),
        currentHash: receipt?.blockHash || receipt?.hash || txHash || '',
        previousHash: '',
        blockNumber: receipt?.blockNumber || 0,
        gasUsed: receipt?.gasUsed?.toString() || '0'
      };
    }
    
    return { txHash, blockchainData };
  }

  async confirmDelivery(id: number): Promise<{ txHash: string; blockchainData: any }> {
    if (!this.contract) throw new Error('Contract not initialized');
    const tx = await this.contract.confirmDelivery(id);
    const txHash = tx.hash;
    
    let receipt;
    try {
      receipt = await tx.wait();
    } catch (error: any) {
      throw new Error(`Transaction failed: ${error.message || 'Unknown error'}`);
    }
    
    let blockchainData;
    try {
      blockchainData = await this.getBlockchainData(receipt);
      this.displayBlockchainData('Delivery Confirmed', blockchainData);
    } catch (error: any) {
      console.error('Error getting blockchain data:', error);
      blockchainData = {
        nonce: 0,
        timestamp: Math.floor(Date.now() / 1000),
        currentHash: receipt?.blockHash || receipt?.hash || txHash || '',
        previousHash: '',
        blockNumber: receipt?.blockNumber || 0,
        gasUsed: receipt?.gasUsed?.toString() || '0'
      };
    }
    
    return { txHash, blockchainData };
  }

  async registerStakeholder(address: string, name: string, role: Role): Promise<{ txHash: string; blockchainData: any }> {
    if (!this.contract) throw new Error('Contract not initialized');
    const tx = await this.contract.registerStakeholder(address, name, role);
    const txHash = tx.hash;
    
    let receipt;
    try {
      receipt = await tx.wait();
    } catch (error: any) {
      throw new Error(`Transaction failed: ${error.message || 'Unknown error'}`);
    }
    
    let blockchainData;
    try {
      blockchainData = await this.getBlockchainData(receipt);
      this.displayBlockchainData('Stakeholder Registered', blockchainData);
    } catch (error: any) {
      console.error('Error getting blockchain data:', error);
      blockchainData = {
        nonce: 0,
        timestamp: Math.floor(Date.now() / 1000),
        currentHash: receipt?.blockHash || receipt?.hash || txHash || '',
        previousHash: '',
        blockNumber: receipt?.blockNumber || 0,
        gasUsed: receipt?.gasUsed?.toString() || '0'
      };
    }
    
    return { txHash, blockchainData };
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
    
    // Validate receipt exists
    if (!receipt) {
      throw new Error('Receipt is null or undefined');
    }
    
    // Get transaction hash from receipt (ethers v6 might use 'hash' instead of 'transactionHash')
    const txHash = receipt.hash || receipt.transactionHash;
    const blockNumber = receipt.blockNumber;
    const blockHash = receipt.blockHash;
    
    // At minimum, we need blockNumber to proceed
    if (!blockNumber) {
      console.warn('Block number not found in receipt, using fallback');
      return {
        nonce: 0,
        timestamp: Math.floor(Date.now() / 1000),
        currentHash: blockHash || txHash || '',
        previousHash: '',
        blockNumber: 0,
        gasUsed: receipt.gasUsed?.toString() || '0'
      };
    }
    
    try {
      const block = await this.provider!.getBlock(blockNumber);
      
      if (!block) {
        throw new Error('Failed to fetch block');
      }
      
      // Try to get transaction details if we have the hash
      let transaction = null;
      if (txHash) {
        try {
          transaction = await this.provider!.getTransaction(txHash);
        } catch (error) {
          console.warn('Could not fetch transaction details, using block data only:', error);
        }
      }
      
      // Ensure all values are properly typed (convert BigInt to number if needed)
      return {
        nonce: transaction ? Number(transaction.nonce) : 0,
        timestamp: Number(block.timestamp),
        currentHash: String(blockHash || block.hash || txHash || ''),
        previousHash: String(block.parentHash || ''),
        blockNumber: Number(blockNumber),
        gasUsed: receipt.gasUsed?.toString() || '0'
      };
    } catch (error: any) {
      console.error('Error getting blockchain data:', error);
      // Return fallback data if transaction details can't be fetched
      return {
        nonce: 0,
        timestamp: Math.floor(Date.now() / 1000),
        currentHash: String(blockHash || txHash || ''),
        previousHash: '',
        blockNumber: Number(blockNumber) || 0,
        gasUsed: receipt.gasUsed?.toString() || '0'
      };
    }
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

  // Get transaction history for a product from blockchain events
  async getProductTransactionHistory(productId: number): Promise<Array<{
    nonce: number;
    timestamp: number;
    currentHash: string;
    previousHash: string;
    blockNumber: number;
    state: number;
    txHash: string;
  }>> {
    if (!this.contract || !this.provider) await this.initialize();
    
    const history: Array<{
      nonce: number;
      timestamp: number;
      currentHash: string;
      previousHash: string;
      blockNumber: number;
      state: number;
      txHash: string;
    }> = [];

    try {
      // Get contract deployment block (or use a reasonable starting point)
      const latestBlock = await this.provider!.getBlockNumber();
      const fromBlock = Math.max(0, latestBlock - 10000); // Last 10000 blocks (adjust as needed)

      // Query StateChanged events for this product (productId is indexed)
      const stateChangedFilter = this.contract!.filters.StateChanged(productId, null, null);
      const stateChangedEvents = await this.contract!.queryFilter(stateChangedFilter, fromBlock, latestBlock);

      // Also query ProductCreated event for this product (productId is indexed)
      const productCreatedFilter = this.contract!.filters.ProductCreated(productId, null, null);
      const productCreatedEvents = await this.contract!.queryFilter(productCreatedFilter, fromBlock, latestBlock);

      // Combine and process events
      const allEvents = [
        ...productCreatedEvents.map((e: any) => ({ ...e, type: 'ProductCreated' })),
        ...stateChangedEvents.map((e: any) => ({ ...e, type: 'StateChanged' }))
      ].sort((a, b) => Number(a.blockNumber) - Number(b.blockNumber)); // Sort by block number

      // Fetch blockchain data for each event
      for (const event of allEvents) {
        try {
          const receipt = await this.provider!.getTransactionReceipt(event.transactionHash);
          if (receipt) {
            const blockchainData = await this.getBlockchainData(receipt);
            // Extract state from event args
            let state = 0;
            if (event.type === 'ProductCreated') {
              state = 0; // Created state
            } else if (event.type === 'StateChanged' && event.args && event.args.length > 1) {
              state = Number(event.args[1] || 0);
            }
            
            history.push({
              nonce: blockchainData.nonce,
              timestamp: blockchainData.timestamp,
              currentHash: blockchainData.currentHash,
              previousHash: blockchainData.previousHash,
              blockNumber: blockchainData.blockNumber,
              state: state,
              txHash: event.transactionHash
            });
          }
        } catch (error) {
          console.error(`Error processing event for block ${event.blockNumber}:`, error);
        }
      }
    } catch (error) {
      console.error('Error fetching product transaction history:', error);
    }

    return history;
  }
}

export const contractService = new ContractService();