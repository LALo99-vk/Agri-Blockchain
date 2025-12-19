import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Factory, Inbox, ArrowRight, Package } from 'lucide-react';
import { Layout } from '../../components/Layout';
import { ProductCard } from '../../components/ProductCard';
import { ProductSearch } from '../../components/ProductSearch';
import { BlockchainDataDisplay } from '../../components/BlockchainDataDisplay';
import { contractService } from '../../utils/contract';
import { useWalletStore } from '../../store/walletStore';
import { Product } from '../../types';
import toast from 'react-hot-toast';

export function ManufacturerDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [distributorAddress, setDistributorAddress] = useState('');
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
      const assignedProducts = await contractService.getProductsByManufacturer(address);
      // Filter to show only products currently assigned (state = ToManufacturer)
      const currentProducts = assignedProducts.filter(p => p.state === 1 && p.manufacturer === address);
      setProducts(currentProducts);
    } catch (error) {
      console.error('Error loading products:', error);
      setProducts([]);
    }
  };

  const handleTransferToDistributor = async (productId: number) => {
    if (!distributorAddress) {
      toast.error('Please enter distributor address');
      return;
    }

    try {
      setLoading(true);
      const { txHash, blockchainData: data } = await contractService.transferToDistributor(productId, distributorAddress);
      toast.success(`Product transferred! Transaction: ${txHash.slice(0, 10)}...`);
      setBlockchainData({
        nonce: data.nonce,
        timestamp: data.timestamp,
        currentHash: data.currentHash,
        previousHash: data.previousHash
      });
      setDistributorAddress('');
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
          background: 'linear-gradient(135deg, #64748b 0%, #f97316 50%, #ea580c 100%)'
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
                <Factory className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Manufacturer Dashboard</h1>
                <p className="text-white/80">Process and manage incoming products</p>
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
              <Inbox className="w-8 h-8 text-white mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">Incoming Products</h3>
              <p className="text-3xl font-bold text-white">
                {products.filter(p => p.state === 1).length}
              </p>
            </div>

            <div className="bg-white/20 backdrop-blur-md rounded-xl p-6 border border-white/30">
              <Package className="w-8 h-8 text-white mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">Processing</h3>
              <p className="text-3xl font-bold text-white">
                {products.filter(p => p.state === 1 && p.manufacturer === address).length}
              </p>
            </div>

            <div className="bg-white/20 backdrop-blur-md rounded-xl p-6 border border-white/30">
              <ArrowRight className="w-8 h-8 text-white mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">Shipped Out</h3>
              <p className="text-3xl font-bold text-white">
                {products.filter(p => p.state > 1).length}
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
                      product.state === 1 && (
                        <div className="space-y-3">
                          <input
                            type="text"
                            placeholder="Distributor Address"
                            value={distributorAddress}
                            onChange={(e) => setDistributorAddress(e.target.value)}
                            className="w-full px-3 py-2 bg-white/20 border border-white/30 rounded text-white placeholder-white/60 text-sm"
                          />
                          <button
                            onClick={() => handleTransferToDistributor(product.id)}
                            disabled={loading}
                            className="w-full px-3 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 transition-colors text-sm disabled:opacity-50"
                          >
                            {loading ? 'Processing...' : 'Send to Distributor'}
                          </button>
                        </div>
                      )
                    }
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <Factory className="w-20 h-20 text-white/30 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">No Products Available</h3>
                <p className="text-white/70">Waiting for products from farmers</p>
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