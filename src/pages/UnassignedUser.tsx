import { motion } from 'framer-motion';
import { UserX, Copy, CheckCircle, Mail, Search, Info, AlertCircle, Users, ArrowRight } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useWalletStore } from '../store/walletStore';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Role } from '../types';
import toast from 'react-hot-toast';

export function UnassignedUser() {
  const { address, role } = useWalletStore();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  // Redirect if user gets assigned a role
  useEffect(() => {
    if (role !== Role.None) {
      const routes = {
        [Role.Farmer]: '/farmer',
        [Role.Manufacturer]: '/manufacturer',
        [Role.Distributor]: '/distributor',
        [Role.Retailer]: '/retailer',
        [Role.Consumer]: '/consumer',
        [Role.Admin]: '/admin'
      };
      navigate(routes[role] || '/');
    }
  }, [role, navigate]);

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      toast.success('Address copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const features = [
    {
      icon: Search,
      title: 'Track Products',
      description: 'Search and track any product in the supply chain using its ID',
      action: () => navigate('/tracker'),
      color: 'from-blue-500 to-cyan-600'
    },
    {
      icon: Info,
      title: 'Learn More',
      description: 'Discover how the blockchain supply chain system works',
      action: () => {
        // Scroll to info section or show modal
        toast.info('Learn more about our supply chain system');
      },
      color: 'from-purple-500 to-pink-600'
    },
    {
      icon: Users,
      title: 'Contact Admin',
      description: 'Reach out to system administrator for role registration',
      action: () => {
        // Could open email or show contact info
        toast.info('Contact the system administrator to get registered');
      },
      color: 'from-green-500 to-emerald-600'
    }
  ];

  return (
    <Layout>
      <div className="relative overflow-hidden min-h-screen">
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Header Card */}
          <motion.div
            className="bg-white/10 backdrop-blur-md rounded-xl p-8 mb-8 border border-white/20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-orange-500/20 rounded-xl flex items-center justify-center">
                <UserX className="w-8 h-8 text-orange-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">Account Not Registered</h1>
                <p className="text-white/70">Your wallet is connected but not assigned to any role yet</p>
              </div>
            </div>

            {/* Wallet Address */}
            <div className="bg-white/5 rounded-lg p-4 border border-white/10">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/70 text-sm mb-1">Your Wallet Address</p>
                  <p className="text-white font-mono text-sm break-all">{address}</p>
                </div>
                <motion.button
                  onClick={copyAddress}
                  className="ml-4 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {copied ? (
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  ) : (
                    <Copy className="w-5 h-5 text-white" />
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Info Alert */}
          <motion.div
            className="bg-yellow-500/20 backdrop-blur-md rounded-xl p-6 mb-8 border border-yellow-400/30"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-lg font-bold text-yellow-200 mb-2">How to Get Started</h3>
                <p className="text-yellow-100/80 mb-4">
                  To participate in the supply chain, you need to be registered by a system administrator. 
                  Once registered, you'll be assigned a role (Farmer, Manufacturer, Distributor, Retailer, or Consumer).
                </p>
                <div className="space-y-2 text-yellow-100/70 text-sm">
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-4 h-4" />
                    <span>Copy your wallet address above</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-4 h-4" />
                    <span>Contact the system administrator</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-4 h-4" />
                    <span>Provide your address and desired role</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-4 h-4" />
                    <span>Wait for registration confirmation</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Available Features */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-white mb-6">What You Can Do</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:border-white/40 transition-all cursor-pointer group"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  whileHover={{ scale: 1.02, y: -5 }}
                  onClick={feature.action}
                >
                  <div className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{feature.title}</h3>
                  <p className="text-white/70 text-sm">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Role Information */}
          <motion.div
            className="mt-8 bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Users className="w-5 h-5" />
              Available Roles
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { name: 'Farmer', desc: 'Create and manage agricultural products' },
                { name: 'Manufacturer', desc: 'Process products and prepare for distribution' },
                { name: 'Distributor', desc: 'Manage logistics and deliver to retailers' },
                { name: 'Retailer', desc: 'Sell products to consumers' },
                { name: 'Consumer', desc: 'Purchase and track product deliveries' }
              ].map((role) => (
                <div key={role.name} className="bg-white/5 rounded-lg p-4 border border-white/10">
                  <h4 className="font-semibold text-white mb-1">{role.name}</h4>
                  <p className="text-white/60 text-sm">{role.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Help Section */}
          <motion.div
            className="mt-8 bg-gradient-to-r from-blue-500/20 to-purple-500/20 backdrop-blur-md rounded-xl p-6 border border-blue-400/30"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-start gap-4">
              <Mail className="w-6 h-6 text-blue-300 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-lg font-bold text-white mb-2">Need Help?</h3>
                <p className="text-white/80 mb-3">
                  If you're having trouble getting registered or have questions about the system, 
                  please contact the system administrator. Make sure to include your wallet address 
                  when requesting registration.
                </p>
                <div className="flex items-center gap-2 text-white/70 text-sm">
                  <span>Your address is ready to copy above</span>
                  <Copy className="w-4 h-4" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute -top-40 -right-40 w-80 h-80 bg-orange-500/20 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl"
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.5, 0.3, 0.5],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>
      </div>
    </Layout>
  );
}

