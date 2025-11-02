import { create } from 'zustand';
import { WalletState, Role } from '../types';

interface WalletStore extends WalletState {
  setWallet: (address: string, role: Role) => void;
  disconnect: () => void;
}

export const useWalletStore = create<WalletStore>((set) => ({
  address: null,
  role: Role.None,
  isConnected: false,
  setWallet: (address: string, role: Role) =>
    set({ address, role, isConnected: true }),
  disconnect: () => 
    set({ address: null, role: Role.None, isConnected: false }),
}));