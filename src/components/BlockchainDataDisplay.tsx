import { motion } from 'framer-motion';
import { Hash, Clock, Link2, Link } from 'lucide-react';

interface BlockchainDataProps {
  nonce: number;
  timestamp: number;
  currentHash: string;
  previousHash: string;
}

export function BlockchainDataDisplay({ 
  nonce, 
  timestamp, 
  currentHash, 
  previousHash
}: BlockchainDataProps) {
  const formatHash = (hash: string) => {
    if (!hash || hash.length < 22) return hash || 'N/A';
    return `${hash.slice(0, 12)}...${hash.slice(-10)}`;
  };
  const formatDate = (timestamp: number) => {
    if (!timestamp || isNaN(timestamp)) return 'N/A';
    return new Date(Number(timestamp) * 1000).toLocaleString();
  };

  return (
    <motion.div
      className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 mt-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
        <Link2 className="w-5 h-5 text-blue-400" />
        Last Transaction - Blockchain Data
      </h3>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Nonce */}
        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
          <div className="flex items-center gap-3 mb-2">
            <Hash className="w-5 h-5 text-blue-400" />
            <p className="text-white/70 text-sm font-medium">Nonce</p>
          </div>
          <p className="text-white font-mono text-lg font-semibold">{nonce}</p>
        </div>

        {/* Timestamp */}
        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-green-400" />
            <p className="text-white/70 text-sm font-medium">Timestamp</p>
          </div>
          <p className="text-white font-mono text-sm">{timestamp}</p>
          <p className="text-white/60 text-xs mt-1">{formatDate(timestamp)}</p>
        </div>

        {/* Current Hash */}
        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
          <div className="flex items-center gap-3 mb-2">
            <Link className="w-5 h-5 text-yellow-400" />
            <p className="text-white/70 text-sm font-medium">Current Hash</p>
          </div>
          <p className="text-white font-mono text-xs break-all">{formatHash(currentHash)}</p>
          <p className="text-white/50 text-xs mt-1 font-mono">{currentHash}</p>
        </div>

        {/* Previous Hash */}
        <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
          <div className="flex items-center gap-3 mb-2">
            <Link className="w-5 h-5 text-orange-400" />
            <p className="text-white/70 text-sm font-medium">Previous Hash</p>
          </div>
          <p className="text-white font-mono text-xs break-all">{formatHash(previousHash)}</p>
          <p className="text-white/50 text-xs mt-1 font-mono">{previousHash}</p>
        </div>
      </div>
    </motion.div>
  );
}