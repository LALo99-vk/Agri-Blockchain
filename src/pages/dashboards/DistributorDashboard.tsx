import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Truck, Package, ArrowRight, MapPin } from 'lucide-react';
import { Layout } from '../../components/Layout';
import { ProductCard } from '../../components/ProductCard';
import { ProductSearch } from '../../components/ProductSearch';
import { BlockchainDataDisplay } from '../../components/BlockchainDataDisplay';
import { contractService } from '../../utils/contract';
import { useWalletStore } from '../../store/walletStore';
import { Product } from '../../types';
import toast from 'react-hot-toast';

export function DistributorDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [retailerAddress, setRetailerAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [blockchainData, setBlockchainData] = useState<{ nonce: number; timestamp: number; currentHash: string; previousHash: string } | null>(null);
  const { address } = useWalletStore();

  useEffect(() => {
    loadProducts();
  }, [address]);

  useEffect(() => {
    setFilteredProducts(products);
  }, [products]);

  const loadProducts = async () => {
    if (!address) return;
    
    try {
      const assignedProducts = await contractService.getProductsByDistributor(address);
      // Filter to show only products currently assigned (state = ToDistributor)
      const currentProducts = assignedProducts.filter(p => p.state === 2 && p.distributor === address);
      setProducts(currentProducts);
    } catch (error) {
      console.error('Error loading products:', error);
      setProducts([]);
    }
  };

  const handleTransferToRetailer = async (productId: number) => {
    if (!retailerAddress) {
      toast.error('Please enter retailer address');
      return;
    }

    try {
      setLoading(true);
      const { txHash, blockchainData: data } = await contractService.transferToRetailer(productId, retailerAddress);
      toast.success(`Product transferred! Transaction: ${txHash.slice(0, 10)}...`);
      setBlockchainData({
        nonce: data.nonce,
        timestamp: data.timestamp,
        currentHash: data.currentHash,
        previousHash: data.previousHash
      });
      setRetailerAddress('');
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
          background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 50%, #60a5fa 100%)'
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
                <Truck className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Distributor Dashboard</h1>
                <p className="text-white/80">Manage logistics and distribution</p>
              </div>
            </div>
            <div className="text-white/70">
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
            <div className="bg-white/20 backdrop-blur-md rounded-xl p-6 border border-white/30">
              <Package className="w-8 h-8 text-white mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">Received Products</h3>
              <p className="text-3xl font-bold text-white">
                {products.filter(p => p.state === 2).length}
              </p>
            </div>

            <div className="bg-white/20 backdrop-blur-md rounded-xl p-6 border border-white/30">
              <MapPin className="w-8 h-8 text-white mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">In Transit</h3>
              <p className="text-3xl font-bold text-white">
                {products.filter(p => p.state === 2 && p.distributor === address).length}
              </p>
            </div>

            <div className="bg-white/20 backdrop-blur-md rounded-xl p-6 border border-white/30">
              <ArrowRight className="w-8 h-8 text-white mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">Delivered</h3>
              <p className="text-3xl font-bold text-white">
                {products.filter(p => p.state > 2).length}
              </p>
            </div>
          </motion.div>

          {/* Products List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">Available Products</h2>
            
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
                      product.state === 2 && (
                        <div className="space-y-3">
                          <input
                            type="text"
                            placeholder="Retailer Address"
                            value={retailerAddress}
                            onChange={(e) => setRetailerAddress(e.target.value)}
                            className="w-full px-3 py-2 bg-white/20 border border-white/30 rounded text-white placeholder-white/60 text-sm"
                          />
                          <button
                            onClick={() => handleTransferToRetailer(product.id)}
                            disabled={loading}
                            className="w-full px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm disabled:opacity-50"
                          >
                            {loading ? 'Delivering...' : 'Send to Retailer'}
                          </button>
                        </div>
                      )
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <Truck className="w-20 h-20 text-white/30 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">No Products Available</h3>
                <p className="text-white/70">Waiting for products from manufacturers</p>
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