import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hash, Clock, Link2, X } from 'lucide-react';
import { contractService } from '../utils/contract';

interface TransactionHistoryItem {
  nonce: number;
  timestamp: number;
  currentHash: string;
  previousHash: string;
  blockNumber: number;
  state: number;
  txHash: string;
}

interface ProductTransactionHistoryProps {
  productId: number;
  productName?: string;
}

const stateNames = ['Created', 'ToManufacturer', 'ToDistributor', 'ToRetailer', 'Sold', 'Delivered'];

export function ProductTransactionHistory({ productId, productName }: ProductTransactionHistoryProps) {
  const [history, setHistory] = useState<TransactionHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadHistory();
    }
  }, [productId, isOpen]);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const transactionHistory = await contractService.getProductTransactionHistory(productId);
      setHistory(transactionHistory);
    } catch (error) {
      console.error('Error loading transaction history:', error);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const formatHash = (hash: string) => {
    if (!hash || hash.length < 22) return hash || 'N/A';
    return `${hash.slice(0, 16)}...${hash.slice(-12)}`;
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp || isNaN(timestamp)) return 'N/A';
    return new Date(Number(timestamp) * 1000).toLocaleString();
  };

  return (
    <>
      {/* Button to open modal */}
      <button
        onClick={() => setIsOpen(true)}
        className="w-full mt-3 px-4 py-2.5 bg-blue-600/80 hover:bg-blue-600 text-white rounded-lg font-bold text-sm transition-colors flex items-center justify-center gap-2"
      >
        <Link2 className="w-4 h-4" />
        View Transaction History
      </button>

      {/* Modal */}
      <AnimatePresence>
        {isOpen && (
          <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              className="bg-white/95 rounded-2xl border-2 border-gray-300 shadow-2xl w-[600px] h-[600px] overflow-hidden flex flex-col"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b-2 border-gray-200 bg-gradient-to-r from-blue-600 to-blue-700">
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Link2 className="w-5 h-5" />
                    Transaction History
                  </h2>
                  {productName && (
                    <p className="text-white/90 text-xs mt-1">Product: {productName} (ID: #{productId})</p>
                  )}
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/20 hover:bg-white/30 transition-colors text-white ml-2"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
                {loading ? (
                  <div className="flex items-center justify-center py-20">
                    <div className="text-center">
                      <div className="w-16 h-16 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin mx-auto mb-6"></div>
                      <p className="text-gray-700 text-xl font-bold">Loading transaction history from blockchain...</p>
                    </div>
                  </div>
                ) : history.length === 0 ? (
                  <div className="text-center py-20">
                    <Link2 className="w-20 h-20 text-gray-400 mx-auto mb-6" />
                    <p className="text-gray-700 text-2xl font-bold">No transaction history found</p>
                    <p className="text-gray-500 text-lg mt-2">This product has no blockchain transactions yet.</p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    <div className="mb-6">
                      <p className="text-gray-700 text-xl font-bold">
                        Total Transactions: <span className="text-blue-600">{history.length}</span>
                      </p>
                      <p className="text-gray-600 text-sm mt-1">All data retrieved directly from blockchain events</p>
                    </div>
                    {history.map((item, index) => (
                      <motion.div
                        key={`${item.txHash}-${index}`}
                        className="bg-white rounded-xl p-8 border-2 border-gray-200 shadow-lg"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        {/* Transaction Header */}
                        <div className="flex items-center justify-between mb-8 pb-6 border-b-2 border-gray-200">
                          <div className="flex items-center gap-4">
                            <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
                            <div>
                              <h3 className="text-gray-900 font-bold text-2xl">
                                {stateNames[item.state] || `State ${item.state}`}
                              </h3>
                              <p className="text-gray-600 text-lg mt-2 font-semibold">
                                Block #{item.blockNumber} • {formatDate(item.timestamp)}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Transaction Details Grid */}
                        <div className="grid md:grid-cols-2 gap-6">
                          {/* Nonce */}
                          <div className="bg-blue-50 rounded-xl p-6 border-2 border-blue-200">
                            <div className="flex items-center gap-3 mb-4">
                              <Hash className="w-6 h-6 text-blue-600" />
                              <p className="text-gray-800 text-lg font-bold">Nonce</p>
                            </div>
                            <p className="text-gray-900 font-mono text-3xl font-bold">{item.nonce}</p>
                          </div>

                          {/* Timestamp */}
                          <div className="bg-green-50 rounded-xl p-6 border-2 border-green-200">
                            <div className="flex items-center gap-3 mb-4">
                              <Clock className="w-6 h-6 text-green-600" />
                              <p className="text-gray-800 text-lg font-bold">Timestamp</p>
                            </div>
                            <p className="text-gray-900 font-mono text-2xl font-bold mb-2">{item.timestamp}</p>
                            <p className="text-gray-700 text-base font-semibold">{formatDate(item.timestamp)}</p>
                          </div>

                          {/* Current Hash */}
                          <div className="bg-yellow-50 rounded-xl p-6 border-2 border-yellow-200">
                            <div className="flex items-center gap-3 mb-4">
                              <Link2 className="w-6 h-6 text-yellow-600" />
                              <p className="text-gray-800 text-lg font-bold">Current Hash</p>
                            </div>
                            <p className="text-gray-900 font-mono text-base font-bold break-all mb-3">{formatHash(item.currentHash)}</p>
                            <details className="mt-3">
                              <summary className="text-gray-700 text-sm font-semibold cursor-pointer hover:text-gray-900">
                                View Full Hash
                              </summary>
                              <p className="text-gray-800 font-mono text-sm break-all mt-3 p-4 bg-white rounded-lg border border-gray-300">
                                {item.currentHash}
                              </p>
                            </details>
                          </div>

                          {/* Previous Hash */}
                          <div className="bg-orange-50 rounded-xl p-6 border-2 border-orange-200">
                            <div className="flex items-center gap-3 mb-4">
                              <Link2 className="w-6 h-6 text-orange-600" />
                              <p className="text-gray-800 text-lg font-bold">Previous Hash</p>
                            </div>
                            {item.previousHash ? (
                              <>
                                <p className="text-gray-900 font-mono text-base font-bold break-all mb-3">{formatHash(item.previousHash)}</p>
                                <details className="mt-3">
                                  <summary className="text-gray-700 text-sm font-semibold cursor-pointer hover:text-gray-900">
                                    View Full Hash
                                  </summary>
                                  <p className="text-gray-800 font-mono text-sm break-all mt-3 p-4 bg-white rounded-lg border border-gray-300">
                                    {item.previousHash}
                                  </p>
                                </details>
                              </>
                            ) : (
                              <p className="text-gray-600 text-lg font-bold">N/A</p>
                            )}
                          </div>
                        </div>

                        {/* Transaction Hash */}
                        <div className="mt-6 pt-6 border-t-2 border-gray-200">
                          <div className="flex items-center gap-3 mb-4">
                            <Link2 className="w-6 h-6 text-purple-600" />
                            <p className="text-gray-800 text-lg font-bold">Transaction Hash</p>
                          </div>
                          <p className="text-gray-900 font-mono text-base font-bold break-all mb-3">{formatHash(item.txHash)}</p>
                          <details>
                            <summary className="text-gray-700 text-sm font-semibold cursor-pointer hover:text-gray-900">
                              View Full Transaction Hash
                            </summary>
                            <p className="text-gray-800 font-mono text-sm break-all mt-3 p-4 bg-white rounded-lg border border-gray-300">
                              {item.txHash}
                            </p>
                          </details>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 border-t-2 border-gray-200 bg-white flex justify-end">
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-sm transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

