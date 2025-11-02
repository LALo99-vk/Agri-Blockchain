export interface Product {
  id: number;
  name: string;
  farmer: string;
  manufacturer: string;
  distributor: string;
  retailer: string;
  consumer: string;
  state: ProductState;
  createdAt: number;
}

export enum ProductState {
  Created,
  ToManufacturer,
  ToDistributor,
  ToRetailer,
  Sold,
  Delivered
}

export enum Role {
  None,
  Farmer,
  Manufacturer,
  Distributor,
  Retailer,
  Consumer,
  Admin
}

export interface Stakeholder {
  addr: string;
  name: string;
  role: Role;
}

export interface WalletState {
  address: string | null;
  role: Role;
  isConnected: boolean;
}

export interface BlockchainData {
  nonce: number;
  timestamp: number;
  currentHash: string;
  previousHash: string;
  blockNumber: number;
  gasUsed?: string;
}

export interface TransactionResult {
  success: boolean;
  transactionHash: string;
  blockchainData: BlockchainData;
  receipt?: any;
}