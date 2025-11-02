import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { contractService } from '../utils/contract';

export function NetworkStatus() {
  const [networkInfo, setNetworkInfo] = useState<{ name: string; chainId: number } | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkNetwork = async () => {
      try {
        const info = await contractService.getNetworkInfo();
        setNetworkInfo(info);
        setIsConnected(true);
        setError(null);
      } catch (err: any) {
        setError(err.message);
        setIsConnected(false);
      }
    };

    checkNetwork();

    // Listen for network changes
    if (window.ethereum) {
      window.ethereum.on('chainChanged', checkNetwork);
      window.ethereum.on('accountsChanged', checkNetwork);
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('chainChanged', checkNetwork);
        window.ethereum.removeListener('accountsChanged', checkNetwork);
      }
    };
  }, []);

  if (error) {
    return (
      <motion.div
        className="flex items-center gap-2 px-3 py-2 bg-red-500/10 border border-red-500/30 rounded-lg"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <AlertTriangle className="w-4 h-4 text-red-400" />
        <span className="text-red-400 text-sm">Network Error</span>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${
        isConnected
          ? 'bg-green-500/10 border-green-500/30'
          : 'bg-red-500/10 border-red-500/30'
      }`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {isConnected ? (
        <Wifi className="w-4 h-4 text-green-400" />
      ) : (
        <WifiOff className="w-4 h-4 text-red-400" />
      )}
      <span className={`text-sm ${isConnected ? 'text-green-400' : 'text-red-400'}`}>
        {networkInfo ? networkInfo.name : 'Disconnected'}
      </span>
    </motion.div>
  );
}