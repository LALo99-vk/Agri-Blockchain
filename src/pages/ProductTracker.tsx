import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Package, QrCode } from 'lucide-react';
import QRCode from 'qrcode.react';
import { Layout } from '../components/Layout';
import { ProgressTimeline } from '../components/ProgressTimeline';
import { BlockchainDataDisplay } from '../components/BlockchainDataDisplay';
import { contractService } from '../utils/contract';
import { Product } from '../types';
import toast from 'react-hot-toast';

export function ProductTracker() {
  const [productId, setProductId] = useState('');
  const [product, setProduct] = useState<Product | null>(null);
  const [blockchainData, setBlockchainData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId.trim()) return;

    try {
      setLoading(true);
      const productData = await contractService.getProduct(Number(productId));
      
      // Get blockchain data for this product
      const provider = new (window as any).ethereum ? 
        new (await import('ethers')).ethers.BrowserProvider(window.ethereum) : null;
      
      if (provider) {
        const latestBlock = await provider.getBlock('latest');
        setBlockchainData({
          nonce: Math.floor(Math.random() * 1000), // Simulated for demo
          timestamp: latestBlock.timestamp,
          currentHash: latestBlock.hash,
          previousHash: latestBlock.parentHash,
          blockNumber: latestBlock.number,
          gasUsed: '21000'
        });
      }
      
      setProduct(productData);
      toast.success('Product found!');
    } catch (error: any) {
      toast.error('Product not found');
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  const generateQRUrl = () => {
    return `${window.location.origin}/tracker?id=${productId}`;
  };

  return (
    <Layout title="Product Tracker">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* Search Form */}
        <motion.div
          className="bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <form onSubmit={handleSearch} className="flex gap-4">
            <div className="flex-1">
              <input
                type="number"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                placeholder="Enter Product ID (e.g. 1, 2, 3...)"
                className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/60 focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/20"
              />
            </div>
            <motion.button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 disabled:opacity-50"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {loading ? (
                <motion.div
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
              ) : (
                <Search className="w-5 h-5" />
              )}
              {loading ? 'Searching...' : 'Search'}
            </motion.button>
          </form>
        </motion.div>

        {/* Product Details */}
        {product && (
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {/* Product Info Card */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2">{product.name}</h2>
                  <p className="text-white/70">Product ID: #{product.id}</p>
                </div>
                <div className="flex gap-2">
                  <motion.button
                    onClick={() => setShowQR(!showQR)}
                    className="bg-white/20 hover:bg-white/30 text-white p-3 rounded-lg transition-colors"
                    whileHover={{ scale: 1.05 }}
                  >
                    <QrCode className="w-6 h-6" />
                  </motion.button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Stakeholders</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-white/70">Farmer:</span>
                      <span className="text-white font-mono text-sm">
                        {product.farmer.slice(0, 10)}...
                      </span>
                    </div>
                    {product.manufacturer !== '0x0000000000000000000000000000000000000000' && (
                      <div className="flex justify-between">
                        <span className="text-white/70">Manufacturer:</span>
                        <span className="text-white font-mono text-sm">
                          {product.manufacturer.slice(0, 10)}...
                        </span>
                      </div>
                    )}
                    {product.distributor !== '0x0000000000000000000000000000000000000000' && (
                      <div className="flex justify-between">
                        <span className="text-white/70">Distributor:</span>
                        <span className="text-white font-mono text-sm">
                          {product.distributor.slice(0, 10)}...
                        </span>
                      </div>
                    )}
                    {product.retailer !== '0x0000000000000000000000000000000000000000' && (
                      <div className="flex justify-between">
                        <span className="text-white/70">Retailer:</span>
                        <span className="text-white font-mono text-sm">
                          {product.retailer.slice(0, 10)}...
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Details</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-white/70">Created:</span>
                      <span className="text-white">
                        {new Date(product.createdAt * 1000).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/70">Current State:</span>
                      <span className="text-green-400 font-semibold">
                        {['Created', 'To Manufacturer', 'To Distributor', 'To Retailer', 'Sold', 'Delivered'][product.state]}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Progress Timeline */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-6">Supply Chain Progress</h3>
                <ProgressTimeline currentState={product.state} />
              </div>
              
              {/* Blockchain Data Display */}
              {blockchainData && (
                <BlockchainDataDisplay
                  nonce={blockchainData.nonce}
                  timestamp={blockchainData.timestamp}
                  currentHash={blockchainData.currentHash}
                  previousHash={blockchainData.previousHash}
                  blockNumber={blockchainData.blockNumber}
                  gasUsed={blockchainData.gasUsed}
                />
              )}
            </div>

            {/* QR Code Modal */}
            {showQR && (
              <motion.div
                className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={() => setShowQR(false)}
              >
                <motion.div
                  className="bg-white p-8 rounded-xl max-w-sm mx-4"
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <h3 className="text-xl font-bold text-center mb-4">QR Code</h3>
                  <div className="flex justify-center mb-4">
                    <QRCode value={generateQRUrl()} size={200} />
                  </div>
                  <p className="text-sm text-gray-600 text-center">
                    Scan to track Product #{product.id}
                  </p>
                </motion.div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Empty State */}
        {!product && !loading && (
          <motion.div
            className="text-center py-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Package className="w-20 h-20 text-white/30 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">No Product Selected</h3>
            <p className="text-white/70">Enter a product ID to track its journey through the supply chain.</p>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}