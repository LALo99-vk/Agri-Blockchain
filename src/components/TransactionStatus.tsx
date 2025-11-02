import { motion } from 'framer-motion';
import { CheckCircle, Clock, AlertCircle, ExternalLink } from 'lucide-react';
import { contractService } from '../utils/contract';

interface TransactionStatusProps {
  txHash?: string;
  status: 'pending' | 'success' | 'error';
  message: string;
}

export function TransactionStatus({ txHash, status, message }: TransactionStatusProps) {
  const getIcon = () => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
    }
  };

  const getBackgroundColor = () => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/10 border-yellow-500/30';
      case 'success':
        return 'bg-green-500/10 border-green-500/30';
      case 'error':
        return 'bg-red-500/10 border-red-500/30';
    }
  };

  return (
    <motion.div
      className={`p-4 rounded-lg border backdrop-blur-md ${getBackgroundColor()}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <div className="flex items-center gap-3">
        {getIcon()}
        <div className="flex-1">
          <p className="text-white font-medium">{message}</p>
          {txHash && (
            <div className="flex items-center gap-2 mt-1">
              <span className="text-white/60 text-sm">TX: {txHash.slice(0, 10)}...</span>
              <button
                onClick={() => window.open(contractService.getBlockExplorerUrl(txHash), '_blank')}
                className="text-blue-400 hover:text-blue-300 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}