import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, AlertCircle } from 'lucide-react';
import { contractService } from '../utils/contract';
import { useWalletStore } from '../store/walletStore';
import toast from 'react-hot-toast';

interface WalletConnectionProps {
  onConnect?: () => void;
}

export function WalletConnection({ onConnect }: WalletConnectionProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const { setWallet, disconnect, isConnected, address } = useWalletStore();

  const handleConnect = async () => {
    try {
      setIsConnecting(true);
      
      if (typeof window.ethereum === 'undefined') {
        toast.error('MetaMask not installed!');
        return;
      }

      await window.ethereum.request({ method: 'eth_requestAccounts' });
      const { address, role } = await contractService.connectWallet();
      
      setWallet(address, role);
      toast.success(`Connected! Role: ${getRoleName(role)}`);
      onConnect?.();
    } catch (error: any) {
      toast.error(error.message || 'Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    disconnect();
    toast.success('Wallet disconnected');
  };

  const getRoleName = (role: number) => {
    const roles = ['None', 'Farmer', 'Manufacturer', 'Distributor', 'Retailer', 'Consumer', 'Admin'];
    return roles[role] || 'Unknown';
  };

  if (isConnected) {
    return (
      <motion.div 
        className="flex items-center gap-3 bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl border border-white/30"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
        <span className="text-white font-medium">
          {address?.slice(0, 6)}...{address?.slice(-4)}
        </span>
        <button
          onClick={handleDisconnect}
          className="text-red-300 hover:text-red-200 transition-colors"
        >
          ×
        </button>
      </motion.div>
    );
  }

  return (
    <motion.button
      onClick={handleConnect}
      disabled={isConnecting}
      className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg flex items-center gap-2 transition-all duration-300 disabled:opacity-70"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      {isConnecting ? (
        <>
          <motion.div
            className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          Connecting...
        </>
      ) : (
        <>
          <Wallet className="w-4 h-4" />
          Connect Wallet
        </>
      )}
    </motion.button>
  );
}