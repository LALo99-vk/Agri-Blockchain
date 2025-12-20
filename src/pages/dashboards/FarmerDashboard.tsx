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
import { saveBlockchainData, loadBlockchainData } from '../../utils/blockchainStorage';
import toast from 'react-hot-toast';

export function FarmerDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [productName, setProductName] = useState('');
  const [manufacturerAddresses, setManufacturerAddresses] = useState<Record<number, string>>({});
  const [loadingProducts, setLoadingProducts] = useState<Record<number, boolean>>({});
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
      // Small delay to ensure blockchain state is updated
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
      const farmerProducts = await contractService.getProductsByFarmer(address);
      setProducts(farmerProducts);
    } catch (error) {
      console.error('Error loading products:', error);
      setProducts([]);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim()) return;

    try {
      setLoading(true);
      const { txHash, blockchainData: data } = await contractService.createProduct(productName);
      toast.success(`Product created! Transaction: ${txHash.slice(0, 10)}...`);
      
      // Set blockchain data if available
      if (data) {
        const blockchainDataObj = {
          nonce: data.nonce,
          timestamp: data.timestamp,
          currentHash: data.currentHash,
          previousHash: data.previousHash
        };
        setBlockchainData(blockchainDataObj);
        saveBlockchainData(blockchainDataObj);
      }
      
      setProductName('');
      setShowCreateForm(false);
      
      // Reload products with retry logic
      const retryLoad = async (attempts = 0) => {
        if (attempts < 3) {
          await new Promise(resolve => setTimeout(resolve, 2000));
          await loadProducts();
          // Check if product appeared, if not retry
          const currentProducts = await contractService.getProductsByFarmer(address!);
          if (currentProducts.length === products.length && attempts < 2) {
            retryLoad(attempts + 1);
          }
        }
      };
      retryLoad();
    } catch (error: any) {
      toast.error(error.message || 'Failed to create product');
      setBlockchainData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleTransferToManufacturer = async (productId: number) => {
    const address = manufacturerAddresses[productId];
    if (!address || !address.trim()) {
      toast.error('Please enter manufacturer address');
      return;
    }

    try {
      setLoadingProducts(prev => ({ ...prev, [productId]: true }));
      const { txHash, blockchainData: data } = await contractService.transferToManufacturer(productId, address);
      toast.success(`Product transferred! Transaction: ${txHash.slice(0, 10)}...`);
      const blockchainDataObj = {
        nonce: data.nonce,
        timestamp: data.timestamp,
        currentHash: data.currentHash,
        previousHash: data.previousHash
      };
      setBlockchainData(blockchainDataObj);
      saveBlockchainData(blockchainDataObj);
      // Clear only this product's address
      setManufacturerAddresses(prev => {
        const updated = { ...prev };
        delete updated[productId];
        return updated;
      });
      loadProducts();
    } catch (error: any) {
      toast.error(error.message || 'Failed to transfer product');
      setBlockchainData(null);
    } finally {
      setLoadingProducts(prev => {
        const updated = { ...prev };
        delete updated[productId];
        return updated;
      });
    }
  };

  return (
    <Layout>
      <div 
        className="min-h-screen"
        style={{
          background: 'linear-gradient(135deg, #0F2F2A, #163F39)'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <motion.div
            className="mb-8"
            style={{
              background: 'rgba(255, 255, 255, 0.10)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              borderRadius: '16px',
              padding: '20px'
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255, 255, 255, 0.15)' }}>
                <Tractor className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold" style={{ color: '#FFFFFF' }}>Farmer Dashboard</h1>
                <p style={{ color: '#CFE8DC' }}>Manage your agricultural products</p>
              </div>
            </div>
            <div style={{ color: 'rgba(255,255,255,0.6)' }}>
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
              className="text-left transition-colors"
              style={{
                background: 'rgba(255, 255, 255, 0.10)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                borderRadius: '16px',
                padding: '20px'
              }}
              whileHover={{ scale: 1.02 }}
            >
              <Plus className="w-8 h-8 mb-3" style={{ color: '#81C784' }} />
              <h3 className="text-lg font-semibold mb-2" style={{ color: '#FFFFFF' }}>Create Product</h3>
              <p style={{ color: '#CFE8DC' }}>Add new agricultural product to the supply chain</p>
            </motion.button>

            <div
              style={{
                background: 'rgba(255, 255, 255, 0.10)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                borderRadius: '16px',
                padding: '20px'
              }}
            >
              <Package className="w-8 h-8 mb-3" style={{ color: '#81C784' }} />
              <h3 className="text-lg font-semibold mb-2" style={{ color: '#CFE8DC' }}>Total Products</h3>
              <p className="text-3xl font-bold" style={{ color: '#FFFFFF' }}>{products.length}</p>
            </div>

            <div
              style={{
                background: 'rgba(255, 255, 255, 0.10)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                borderRadius: '16px',
                padding: '20px'
              }}
            >
              <Send className="w-8 h-8 mb-3" style={{ color: '#81C784' }} />
              <h3 className="text-lg font-semibold mb-2" style={{ color: '#CFE8DC' }}>Products Shipped</h3>
              <p className="text-3xl font-bold" style={{ color: '#FFFFFF' }}>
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
                className="max-w-md w-full mx-4"
                style={{
                  background: 'rgba(255, 255, 255, 0.10)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  borderRadius: '16px',
                  padding: '20px'
                }}
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
              >
                <h3 className="text-2xl font-bold mb-6" style={{ color: '#FFFFFF' }}>Create New Product</h3>
                <form onSubmit={handleCreateProduct} className="space-y-4">
                  <div>
                    <label className="block mb-2" style={{ color: '#CFE8DC' }}>Product Name</label>
                    <input
                      type="text"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      placeholder="e.g. Organic Tomatoes, Fresh Wheat..."
                      className="w-full px-4 py-3 rounded-lg transition-colors"
                      style={{
                        background: 'rgba(255, 255, 255, 0.15)',
                        border: '1px solid rgba(255, 255, 255, 0.25)',
                        color: '#FFFFFF'
                      }}
                      required
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="flex-1 px-4 py-3 rounded-lg transition-colors"
                      style={{
                        background: 'rgba(255, 255, 255, 0.15)',
                        color: '#FFFFFF',
                        border: '1px solid rgba(255, 255, 255, 0.25)'
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 px-4 py-3 rounded-lg transition-colors disabled:opacity-50"
                      style={{
                        background: loading ? '#66BB6A' : '#4CAF50',
                        color: '#FFFFFF'
                      }}
                      onMouseEnter={(e) => {
                        if (!loading) e.currentTarget.style.background = '#45A049';
                      }}
                      onMouseLeave={(e) => {
                        if (!loading) e.currentTarget.style.background = '#4CAF50';
                      }}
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
            <h2 className="text-2xl font-bold mb-6" style={{ color: '#FFFFFF' }}>My Products</h2>
            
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
                            value={manufacturerAddresses[product.id] || ""}
                            onChange={(e) =>
                              setManufacturerAddresses(prev => ({
                                ...prev,
                                [product.id]: e.target.value
                              }))
                            }
                            className="w-full px-3 py-2 rounded text-sm transition-colors"
                            style={{
                              background: 'rgba(255, 255, 255, 0.15)',
                              border: '1px solid rgba(255, 255, 255, 0.25)',
                              color: '#FFFFFF'
                            }}
                          />
                          <button
                            onClick={() => handleTransferToManufacturer(product.id)}
                            disabled={loadingProducts[product.id]}
                            className="w-full px-3 py-2 rounded text-sm transition-colors disabled:opacity-50"
                            style={{
                              background: loadingProducts[product.id] ? '#66BB6A' : '#4CAF50',
                              color: '#FFFFFF'
                            }}
                            onMouseEnter={(e) => {
                              if (!loadingProducts[product.id]) e.currentTarget.style.background = '#45A049';
                            }}
                            onMouseLeave={(e) => {
                              if (!loadingProducts[product.id]) e.currentTarget.style.background = '#4CAF50';
                            }}
                          >
                            {loadingProducts[product.id] ? 'Processing...' : 'Transfer to Manufacturer'}
                          </button>
                        </div>
                      )
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <Package className="w-20 h-20 mx-auto mb-4" style={{ color: 'rgba(255,255,255,0.3)' }} />
                <h3 className="text-xl font-bold mb-2" style={{ color: '#FFFFFF' }}>No Products Yet</h3>
                <p style={{ color: '#CFE8DC' }}>Create your first product to get started</p>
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