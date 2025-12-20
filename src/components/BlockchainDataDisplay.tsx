import { motion } from 'framer-motion';
import { Hash, Clock, Link2, Link } from 'lucide-react';

interface BlockchainDataProps {
  nonce: number | null;
  timestamp: number | null;
  currentHash: string | null;
  previousHash: string | null;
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

  const hasData = nonce !== null && timestamp !== null && currentHash !== null;

  return (
    <motion.div
      className="mt-6"
      style={{
        background: 'rgba(255, 255, 255, 0.10)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.18)',
        borderRadius: '16px',
        padding: '20px'
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="text-lg font-bold mb-6 flex items-center gap-2" style={{ color: '#FFFFFF' }}>
        <Link2 className="w-5 h-5" style={{ color: '#81C784' }} />
        Last Transaction - Blockchain Data
      </h3>
      
      {hasData ? (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Nonce */}
          <div 
            className="rounded-lg p-4"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)'
            }}
          >
            <div className="flex items-center gap-3 mb-2">
              <Hash className="w-5 h-5" style={{ color: '#81C784' }} />
              <p className="text-sm font-medium" style={{ color: '#CFE8DC' }}>Nonce</p>
            </div>
            <p className="font-mono text-lg font-semibold" style={{ color: '#FFFFFF' }}>{nonce}</p>
          </div>
            
          {/* Timestamp */}
          <div 
            className="rounded-lg p-4"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)'
            }}
          >
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-5 h-5" style={{ color: '#81C784' }} />
              <p className="text-sm font-medium" style={{ color: '#CFE8DC' }}>Timestamp</p>
            </div>
            <p className="font-mono text-sm" style={{ color: '#FFFFFF' }}>{timestamp}</p>
            <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.6)' }}>{formatDate(timestamp!)}</p>
          </div>
          
          {/* Current Hash */}
          <div 
            className="rounded-lg p-4"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)'
            }}
          >
            <div className="flex items-center gap-3 mb-2">
              <Link className="w-5 h-5" style={{ color: '#81C784' }} />
              <p className="text-sm font-medium" style={{ color: '#CFE8DC' }}>Current Hash</p>
            </div>
            <p 
              className="font-mono text-xs mt-1" 
              style={{ 
                color: '#FFFFFF',
                wordBreak: 'break-all',
                overflowWrap: 'anywhere'
              }}
            >
              {formatHash(currentHash!)}
            </p>
            <p 
              className="font-mono text-xs mt-1" 
              style={{ 
                color: 'rgba(255,255,255,0.5)',
                wordBreak: 'break-all',
                overflowWrap: 'anywhere'
              }}
            >
              {currentHash}
            </p>
          </div>
            
          {/* Previous Hash */}
          <div 
            className="rounded-lg p-4"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)'
            }}
          >
            <div className="flex items-center gap-3 mb-2">
              <Link className="w-5 h-5" style={{ color: '#81C784' }} />
              <p className="text-sm font-medium" style={{ color: '#CFE8DC' }}>Previous Hash</p>
            </div>
            <p 
              className="font-mono text-xs mt-1" 
              style={{ 
                color: '#FFFFFF',
                wordBreak: 'break-all',
                overflowWrap: 'anywhere'
              }}
            >
              {formatHash(previousHash || '')}
            </p>
            <p 
              className="font-mono text-xs mt-1" 
              style={{ 
                color: 'rgba(255,255,255,0.5)',
                wordBreak: 'break-all',
                overflowWrap: 'anywhere'
              }}
            >
              {previousHash || 'N/A'}
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>No transaction data available yet. Complete a transaction to see blockchain data here.</p>
        </div>
      )}
    </motion.div>
  );
}