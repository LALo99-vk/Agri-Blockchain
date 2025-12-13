import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Tractor, Plus, Send, Package } from 'lucide-react';
import { Layout } from '../../components/Layout';
import { ProductCard } from '../../components/ProductCard';
import { ProductSearch } from '../../components/ProductSearch';
import { BlockchainDataDisplay } from '../../components/BlockchainDataDisplay';
import { contractService } from '../../utils/contract';
import { useWalletStore } from '../../store/walletStore';
import { Product } from '../../types';
import toast from 'react-hot-toast';

export function FarmerDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [productName, setProductName] = useState('');
  const [manufacturerAddress, setManufacturerAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [blockchainData, setBlockchainData] = useState<{ nonce: number; timestamp: number; currentHash: string; previousHash: string } | null>(null);
  const { address } = useWalletStore();

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    setFilteredProducts(products);
  }, [products]);

  const loadProducts = async () => {
    // In a real app, you'd have an API to fetch products by farmer
    // For now, we'll simulate with a few products
    try {
      // This is a mock - in reality you'd call the contract to get products by farmer
      setProducts([]);
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim()) return;

    try {
      setLoading(true);
      const { txHash, blockchainData: data } = await contractService.createProduct(productName);
      toast.success(`Product created! Transaction: ${txHash.slice(0, 10)}...`);
      setBlockchainData({
        nonce: data.nonce,
        timestamp: data.timestamp,
        currentHash: data.currentHash,
        previousHash: data.previousHash
      });
      setProductName('');
      setShowCreateForm(false);
      loadProducts();
    } catch (error: any) {
      toast.error(error.message || 'Failed to create product');
      setBlockchainData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleTransferToManufacturer = async (productId: number) => {
    if (!manufacturerAddress) {
      toast.error('Please enter manufacturer address');
      return;
    }

    try {
      setLoading(true);
      const { txHash, blockchainData: data } = await contractService.transferToManufacturer(productId, manufacturerAddress);
      toast.success(`Product transferred! Transaction: ${txHash.slice(0, 10)}...`);
      setBlockchainData({
        nonce: data.nonce,
        timestamp: data.timestamp,
        currentHash: data.currentHash,
        previousHash: data.previousHash
      });
      setManufacturerAddress('');
      loadProducts();
    } catch (error: any) {
      toast.error(error.message || 'Failed to transfer product');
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
          background: 'linear-gradient(135deg, #059669 0%, #10b981 50%, #34d399 100%)'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <motion.div
            className="bg-white/20 backdrop-blur-md rounded-xl p-8 mb-8 border border-white/30"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-white/30 rounded-xl flex items-center justify-center">
                <Tractor className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Farmer Dashboard</h1>
                <p className="text-white/80">Manage your agricultural products</p>
              </div>
            </div>
            <div className="text-white/70">
              Connected: {address?.slice(0, 10)}...
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <motion.button
              onClick={() => setShowCreateForm(true)}
              className="bg-white/20 backdrop-blur-md rounded-xl p-6 border border-white/30 text-left hover:bg-white/30 transition-colors"
              whileHover={{ scale: 1.02 }}
            >
              <Plus className="w-8 h-8 text-white mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">Create Product</h3>
              <p className="text-white/70">Add new agricultural product to the supply chain</p>
            </motion.button>

            <div className="bg-white/20 backdrop-blur-md rounded-xl p-6 border border-white/30">
              <Package className="w-8 h-8 text-white mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">Total Products</h3>
              <p className="text-3xl font-bold text-white">{products.length}</p>
            </div>

            <div className="bg-white/20 backdrop-blur-md rounded-xl p-6 border border-white/30">
              <Send className="w-8 h-8 text-white mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">Products Shipped</h3>
              <p className="text-3xl font-bold text-white">
                {products.filter(p => p.state > 0).length}
              </p>
            </div>
          </motion.div>

          {/* Create Product Modal */}
          {showCreateForm && (
            <motion.div
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div
                className="bg-white/10 backdrop-blur-md rounded-xl p-8 max-w-md w-full mx-4 border border-white/30"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
              >
                <h3 className="text-2xl font-bold text-white mb-6">Create New Product</h3>
                <form onSubmit={handleCreateProduct} className="space-y-4">
                  <div>
                    <label className="block text-white/80 mb-2">Product Name</label>
                    <input
                      type="text"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      placeholder="e.g. Organic Tomatoes, Fresh Wheat..."
                      className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/60 focus:outline-none focus:border-green-300"
                      required
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="flex-1 px-4 py-3 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                      {loading ? 'Creating...' : 'Create Product'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}

          {/* Products List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">My Products</h2>
            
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
                  <ProductCard
                    key={product.id}
                    product={product}
                    actions={
                      product.state === 0 && (
                        <div className="space-y-3">
                          <input
                            type="text"
                            placeholder="Manufacturer Address"
                            value={manufacturerAddress}
                            onChange={(e) => setManufacturerAddress(e.target.value)}
                            className="w-full px-3 py-2 bg-white/20 border border-white/30 rounded text-white placeholder-white/60 text-sm"
                          />
                          <button
                            onClick={() => handleTransferToManufacturer(product.id)}
                            className="w-full px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-sm"
                          >
                            Transfer to Manufacturer
                          </button>
                        </div>
                      )
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <Package className="w-20 h-20 text-white/30 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">No Products Yet</h3>
                <p className="text-white/70">Create your first product to get started</p>
              </div>
            )}
          </motion.div>

          {/* Blockchain Data Display */}
          {blockchainData && (
            <BlockchainDataDisplay
              nonce={blockchainData.nonce}
              timestamp={blockchainData.timestamp}
              currentHash={blockchainData.currentHash}
              previousHash={blockchainData.previousHash}
            />
          )}
        </div>
      </div>
    </Layout>
  );
}