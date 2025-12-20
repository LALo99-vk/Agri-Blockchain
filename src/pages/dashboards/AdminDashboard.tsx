import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Crown, Users, Package, Plus, BarChart3 } from 'lucide-react';
import { Layout } from '../../components/Layout';
import { BlockchainDataDisplay } from '../../components/BlockchainDataDisplay';
import { contractService } from '../../utils/contract';
import { useWalletStore } from '../../store/walletStore';
import { Role } from '../../types';
import { saveBlockchainData, loadBlockchainData } from '../../utils/blockchainStorage';
import toast from 'react-hot-toast';

export function AdminDashboard() {
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [stakeholderAddress, setStakeholderAddress] = useState('');
  const [stakeholderName, setStakeholderName] = useState('');
  const [stakeholderRole, setStakeholderRole] = useState<Role>(Role.Farmer);
  const [loading, setLoading] = useState(false);
  const [blockchainData, setBlockchainData] = useState<{ nonce: number; timestamp: number; currentHash: string; previousHash: string } | null>(null);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalStakeholders: 0,
    activeTransactions: 0
  });
  const { address } = useWalletStore();

  useEffect(() => {
    loadStats();
    // Load persisted blockchain data on mount
    const persistedData = loadBlockchainData();
    if (persistedData) {
      setBlockchainData(persistedData);
    }
  }, []);

  const loadStats = async () => {
    // Mock stats - in reality, you'd fetch from contract or backend
    setStats({
      totalProducts: 25,
      totalStakeholders: 12,
      activeTransactions: 8
    });
  };

  const handleRegisterStakeholder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stakeholderAddress || !stakeholderName || !stakeholderRole) return;

    try {
      setLoading(true);
      const { txHash, blockchainData: data } = await contractService.registerStakeholder(
        stakeholderAddress,
        stakeholderName,
        stakeholderRole
      );
      toast.success(`Stakeholder registered! Transaction: ${txHash.slice(0, 10)}...`);
      const blockchainDataObj = {
        nonce: data.nonce,
        timestamp: data.timestamp,
        currentHash: data.currentHash,
        previousHash: data.previousHash
      };
      setBlockchainData(blockchainDataObj);
      saveBlockchainData(blockchainDataObj);
      
      // Reset form
      setStakeholderAddress('');
      setStakeholderName('');
      setStakeholderRole(Role.Farmer);
      setShowRegisterForm(false);
      loadStats();
    } catch (error: any) {
      toast.error(error.message || 'Failed to register stakeholder');
      setBlockchainData(null);
    } finally {
      setLoading(false);
    }
  };

  const roleOptions = [
    { value: Role.Farmer, label: 'Farmer' },
    { value: Role.Manufacturer, label: 'Manufacturer' },
    { value: Role.Distributor, label: 'Distributor' },
    { value: Role.Retailer, label: 'Retailer' },
    { value: Role.Consumer, label: 'Consumer' }
  ];

  return (
    <Layout>
      <div 
        className="min-h-screen"
        style={{
          background: 'linear-gradient(135deg, #1f1f23 0%, #d97706 50%, #f59e0b 100%)'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <motion.div
            className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-md rounded-xl p-8 mb-8 border border-yellow-400/30"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center">
                <Crown className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
                <p className="text-yellow-200">System administration and oversight</p>
              </div>
            </div>
            <div className="text-yellow-300">
              Connected: {address?.slice(0, 10)}...
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <motion.button
              onClick={() => setShowRegisterForm(true)}
              className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 text-left hover:bg-white/20 transition-colors group"
              whileHover={{ scale: 1.02, y: -5 }}
            >
              <Plus className="w-8 h-8 text-yellow-400 mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="text-lg font-semibold text-white mb-2">Register Stakeholder</h3>
              <p className="text-white/70 text-sm">Add new participants to the supply chain</p>
            </motion.button>

            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
              <Package className="w-8 h-8 text-blue-400 mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">Total Products</h3>
              <p className="text-3xl font-bold text-white">{stats.totalProducts}</p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
              <Users className="w-8 h-8 text-green-400 mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">Stakeholders</h3>
              <p className="text-3xl font-bold text-white">{stats.totalStakeholders}</p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
              <BarChart3 className="w-8 h-8 text-purple-400 mb-3" />
              <h3 className="text-lg font-semibold text-white mb-2">Active Transactions</h3>
              <p className="text-3xl font-bold text-white">{stats.activeTransactions}</p>
            </div>
          </motion.div>

          {/* System Overview */}
          <motion.div
            className="bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">System Overview</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl font-bold text-green-400">25</span>
                </div>
                <h3 className="text-white font-semibold">Total Products Created</h3>
                <p className="text-white/60 text-sm">Across all farmers</p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl font-bold text-blue-400">18</span>
                </div>
                <h3 className="text-white font-semibold">Products in Transit</h3>
                <p className="text-white/60 text-sm">Moving through supply chain</p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl font-bold text-purple-400">7</span>
                </div>
                <h3 className="text-white font-semibold">Delivered Products</h3>
                <p className="text-white/60 text-sm">Successfully completed journeys</p>
              </div>
            </div>
          </motion.div>

          {/* Register Stakeholder Modal */}
          {showRegisterForm && (
            <motion.div
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div
                className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl p-8 max-w-md w-full mx-4 border border-yellow-400/30"
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
              >
                <h3 className="text-2xl font-bold text-white mb-6">Register New Stakeholder</h3>
                <form onSubmit={handleRegisterStakeholder} className="space-y-4">
                  <div>
                    <label className="block text-white/80 mb-2">Wallet Address</label>
                    <input
                      type="text"
                      value={stakeholderAddress}
                      onChange={(e) => setStakeholderAddress(e.target.value)}
                      placeholder="0x..."
                      className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-lg text-white placeholder-white/60 focus:outline-none focus:border-yellow-400"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-white/80 mb-2">Name</label>
                    <input
                      type="text"
                      value={stakeholderName}
                      onChange={(e) => setStakeholderName(e.target.value)}
                      placeholder="Stakeholder name"
                      className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-lg text-white placeholder-white/60 focus:outline-none focus:border-yellow-400"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-white/80 mb-2">Role</label>
                    <select
                      value={stakeholderRole}
                      onChange={(e) => setStakeholderRole(Number(e.target.value) as Role)}
                      className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-lg text-white focus:outline-none focus:border-yellow-400"
                    >
                      {roleOptions.map((option) => (
                        <option key={option.value} value={option.value} className="bg-gray-800">
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowRegisterForm(false)}
                      className="flex-1 px-4 py-3 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 px-4 py-3 bg-gradient-to-r from-yellow-500 to-orange-600 text-white rounded-lg hover:from-yellow-600 hover:to-orange-700 transition-all disabled:opacity-50"
                    >
                      {loading ? 'Registering...' : 'Register'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}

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