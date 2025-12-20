import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, ShoppingBag, CheckCircle, Clock } from 'lucide-react';
import { Layout } from '../../components/Layout';
import { ProductSearch } from '../../components/ProductSearch';
import { ProgressTimeline } from '../../components/ProgressTimeline';
import { BlockchainDataDisplay } from '../../components/BlockchainDataDisplay';
import { contractService } from '../../utils/contract';
import { useWalletStore } from '../../store/walletStore';
import { Product } from '../../types';
import { saveBlockchainData, loadBlockchainData } from '../../utils/blockchainStorage';
import toast from 'react-hot-toast';

export function ConsumerDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [blockchainData, setBlockchainData] = useState<{ nonce: number; timestamp: number; currentHash: string; previousHash: string } | null>(null);
  const { address } = useWalletStore();

  useEffect(() => {
    loadProducts();
    // Load persisted blockchain data on mount
    const persistedData = loadBlockchainData();
    if (persistedData) {
      setBlockchainData(persistedData);
    }
  }, [address]);

  // Reload products when blockchain data updates (after transaction)
  useEffect(() => {
    if (blockchainData) {
      const timer = setTimeout(() => {
        loadProducts();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [blockchainData]);

  useEffect(() => {
    setFilteredProducts(products);
  }, [products]);

  const loadProducts = async () => {
    if (!address) return;
    
    try {
      const assignedProducts = await contractService.getProductsByConsumer(address);
      setProducts(assignedProducts);
    } catch (error) {
      console.error('Error loading products:', error);
    setProducts([]);
    }
  };

  const handleConfirmDelivery = async (productId: number) => {
    try {
      setLoading(true);
      const { txHash, blockchainData: data } = await contractService.confirmDelivery(productId);
      toast.success(`Delivery confirmed! Transaction: ${txHash.slice(0, 10)}...`);
      const blockchainDataObj = {
        nonce: data.nonce,
        timestamp: data.timestamp,
        currentHash: data.currentHash,
        previousHash: data.previousHash
      };
      setBlockchainData(blockchainDataObj);
      saveBlockchainData(blockchainDataObj);
      loadProducts();
    } catch (error: any) {
      toast.error(error.message || 'Failed to confirm delivery');
      setBlockchainData(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div 
        className="min-h-screen"
        style={{
          background: 'linear-gradient(135deg, #f8fafc 0%, #10b981 50%, #059669 100%)'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <motion.div
            className="bg-white/90 backdrop-blur-md rounded-xl p-8 mb-8 border border-green-200 shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-green-100 rounded-xl flex items-center justify-center">
                <User className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">Consumer Dashboard</h1>
                <p className="text-gray-600">Track your purchases and deliveries</p>
              </div>
            </div>
            <div className="text-gray-500">
              Connected: {address?.slice(0, 10)}...
            </div>
          </motion.div>

          {/* Statistics */}
          <motion.div
            className="grid md:grid-cols-3 gap-6 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="bg-white/90 backdrop-blur-md rounded-xl p-6 border border-green-200 shadow-lg">
              <ShoppingBag className="w-8 h-8 text-green-600 mb-3" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Total Purchases</h3>
              <p className="text-3xl font-bold text-green-600">{products.length}</p>
            </div>

            <div className="bg-white/90 backdrop-blur-md rounded-xl p-6 border border-green-200 shadow-lg">
              <Clock className="w-8 h-8 text-orange-600 mb-3" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Pending Delivery</h3>
              <p className="text-3xl font-bold text-orange-600">
                {products.filter(p => p.state === 4).length}
              </p>
            </div>

            <div className="bg-white/90 backdrop-blur-md rounded-xl p-6 border border-green-200 shadow-lg">
              <CheckCircle className="w-8 h-8 text-green-600 mb-3" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Delivered</h3>
              <p className="text-3xl font-bold text-green-600">
                {products.filter(p => p.state === 5).length}
              </p>
            </div>
          </motion.div>

          {/* Products List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">My Purchases</h2>
            
            {/* Search and Filter */}
            {products.length > 0 && (
              <ProductSearch 
                products={products} 
                onFilteredProductsChange={setFilteredProducts} 
              />
            )}
            
            {products.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="bg-white/90 backdrop-blur-md rounded-xl p-6 border border-green-200 shadow-lg">
                    <div className="flex items-start justify-between mb-6">
                      <div>
                        <h3 className="text-xl font-bold text-gray-800 mb-1">{product.name}</h3>
                        <p className="text-gray-600">Product ID: #{product.id}</p>
                      </div>
                      {product.state === 4 && (
                        <button
                          onClick={() => handleConfirmDelivery(product.id)}
                          disabled={loading}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                        >
                          {loading ? 'Confirming...' : 'Confirm Delivery'}
                        </button>
                      )}
                    </div>
                    
                    <ProgressTimeline currentState={product.state} />
                    
                    <div className="mt-6 text-sm text-gray-600">
                      <p>Purchased on: {new Date(product.createdAt * 1000).toLocaleDateString()}</p>
                      {product.state === 5 && (
                        <p className="text-green-600 font-medium">✓ Delivery confirmed</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <ShoppingBag className="w-20 h-20 text-green-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">No Purchases Yet</h3>
                <p className="text-gray-600">Your purchased products will appear here</p>
              </div>
            )}
          </motion.div>

          {/* Blockchain Data Display - Always visible */}
          <BlockchainDataDisplay
            nonce={blockchainData?.nonce ?? null}
            timestamp={blockchainData?.timestamp ?? null}
            currentHash={blockchainData?.currentHash ?? null}
            previousHash={blockchainData?.previousHash ?? null}
          />
        </div>
      </div>
    </Layout>
  );
}