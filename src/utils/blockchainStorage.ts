// Utility for storing and retrieving blockchain data from localStorage

export interface BlockchainData {
  nonce: number;
  timestamp: number;
  currentHash: string;
  previousHash: string;
}

const BLOCKCHAIN_DATA_KEY = 'agriSupplyChain_lastTransaction';

export const saveBlockchainData = (data: BlockchainData): void => {
  try {
    localStorage.setItem(BLOCKCHAIN_DATA_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving blockchain data to localStorage:', error);
  }
};

export const loadBlockchainData = (): BlockchainData | null => {
  try {
    const stored = localStorage.getItem(BLOCKCHAIN_DATA_KEY);
    if (stored) {
      return JSON.parse(stored) as BlockchainData;
    }
  } catch (error) {
    console.error('Error loading blockchain data from localStorage:', error);
  }
  return null;
};

export const clearBlockchainData = (): void => {
  try {
    localStorage.removeItem(BLOCKCHAIN_DATA_KEY);
  } catch (error) {
    console.error('Error clearing blockchain data from localStorage:', error);
  }
};

