import { create } from 'zustand';
import { WalletState, Role } from '../types';

interface WalletStore extends WalletState {
  setWallet: (address: string, role: Role) => void;
  disconnect: () => void;
  reconnect: () => Promise<void>;
  initialize: () => Promise<void>;
}

// Load from localStorage on module load
const loadStoredWallet = () => {
  if (typeof window === 'undefined') return null;
  try {
    const stored = localStorage.getItem('wallet_storage');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading stored wallet:', error);
  }
  return null;
};

// Initialize from localStorage if available
const initialStored = loadStoredWallet();

export const useWalletStore = create<WalletStore>((set, get) => ({
  address: initialStored?.address || null,
  role: initialStored?.role || Role.None,
  isConnected: initialStored?.isConnected || false,
  setWallet: (address: string, role: Role) => {
    set({ address, role, isConnected: true });
    // Store in localStorage
    try {
      localStorage.setItem('wallet_storage', JSON.stringify({ address, role, isConnected: true }));
    } catch (error) {
      console.error('Error saving wallet:', error);
    }
  },
  disconnect: () => {
    set({ address: null, role: Role.None, isConnected: false });
    try {
      localStorage.removeItem('wallet_storage');
    } catch (error) {
      console.error('Error removing wallet:', error);
    }
  },
  reconnect: async () => {
    const stored = loadStoredWallet();
    if (!stored || !stored.address) return;
    
    try {
      // Check if MetaMask is available and account is still connected
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0 && accounts[0].toLowerCase() === stored.address.toLowerCase()) {
          // Import contractService dynamically to avoid circular dependency
          const { contractService } = await import('../utils/contract');
          const { address, role } = await contractService.connectWallet();
          set({ address, role, isConnected: true });
        } else {
          // Account changed or disconnected
          get().disconnect();
        }
      } else {
        // MetaMask not available
        get().disconnect();
      }
    } catch (error) {
      console.error('Error reconnecting wallet:', error);
      get().disconnect();
    }
  },
  initialize: async () => {
    // Try to reconnect on initialization
    await get().reconnect();
  },
}));