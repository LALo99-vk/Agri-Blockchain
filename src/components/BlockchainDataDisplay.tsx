import { motion } from 'framer-motion';
import { Hash, Clock, Database, Link } from 'lucide-react';

interface BlockchainDataProps {
  nonce: number;
  timestamp: number;
  currentHash: string;
  previousHash: string;
  blockNumber: number;
  gasUsed?: string;
}

export function BlockchainDataDisplay({ 
  nonce, 
  timestamp, 
  currentHash, 
  previousHash, 
  blockNumber, 
  gasUsed 
}: BlockchainDataProps) {
  const formatHash = (hash: string) => `${hash.slice(0, 10)}...${hash.slice(-8)}`;
  const formatDate = (timestamp: number) => new Date(timestamp * 1000).toLocaleString();

  return (
    <motion.div
      className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 mt-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <Database className="w-5 h-5" />
        Blockchain Data
      </h3>
      
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Hash className="w-4 h-4 text-blue-400" />
            <div>
              <p className="text-white/70 text-sm">Nonce</p>
              <p className="text-white font-mono">{nonce}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-green-400" />
            <div>
              <p className="text-white/70 text-sm">Timestamp</p>
              <p className="text-white font-mono">{timestamp}</p>
              <p className="text-white/60 text-xs">{formatDate(timestamp)}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-purple-400" />
            <div>
              <p className="text-white/70 text-sm">Block Number</p>
              <p className="text-white font-mono">{blockNumber}</p>
            </div>
          </div>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Link className="w-4 h-4 text-yellow-400" />
            <div>
              <p className="text-white/70 text-sm">Current Hash</p>
              <p className="text-white font-mono text-xs">{formatHash(currentHash)}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Link className="w-4 h-4 text-orange-400" />
            <div>
              <p className="text-white/70 text-sm">Previous Hash</p>
              <p className="text-white font-mono text-xs">{formatHash(previousHash)}</p>
            </div>
          </div>
          
          {gasUsed && (
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-red-400" />
              <div>
                <p className="text-white/70 text-sm">Gas Used</p>
                <p className="text-white font-mono">{gasUsed}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}