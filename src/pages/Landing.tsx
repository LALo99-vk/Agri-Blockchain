import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, Shield, Globe, TrendingUp } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useWalletStore } from '../store/walletStore';
import { Role } from '../types';
import { useEffect, useRef } from 'react';

export function Landing() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isConnected, role } = useWalletStore();
  const hasAutoRedirectedRef = useRef(false);
  const previousPathRef = useRef<string>(location.pathname);

  useEffect(() => {
    // Detect if user manually navigated to landing page (clicked home/logo)
    const isManualNavigation = previousPathRef.current !== '/' && location.pathname === '/';
    
    // If manually navigating to landing page, allow it and reset redirect flag
    if (isManualNavigation) {
      hasAutoRedirectedRef.current = false;
      previousPathRef.current = location.pathname;
      return;
    }
    
    // Only auto-redirect on initial connection or role change, not on manual navigation
    if (isConnected && !hasAutoRedirectedRef.current) {
      if (role === Role.None) {
        // Redirect to unassigned user page only on initial connection
        hasAutoRedirectedRef.current = true;
        navigate('/unassigned');
      } else if (role !== Role.None) {
        // Redirect to appropriate dashboard based on role
        hasAutoRedirectedRef.current = true;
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
    }
    
    // Reset redirect flag when role changes (user gets assigned a role)
    if (role !== Role.None && hasAutoRedirectedRef.current && location.pathname === '/unassigned') {
      hasAutoRedirectedRef.current = false;
    }
    
    // Track previous path
    previousPathRef.current = location.pathname;
  }, [isConnected, role, navigate, location.pathname]);

  const features = [
    {
      icon: Shield,
      title: 'Blockchain Security',
      description: 'Immutable records ensure data integrity across the supply chain'
    },
    {
      icon: Globe,
      title: 'Global Transparency',
      description: 'Track products from farm to table with complete visibility'
    },
    {
      icon: TrendingUp,
      title: 'Efficiency Boost',
      description: 'Streamlined processes reduce costs and improve delivery times'
    }
  ];

  return (
    <Layout showNavigation={!isConnected}>
      <div className="relative overflow-hidden">
        {/* Hero Section */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <motion.h1 
              className="text-5xl md:text-7xl font-bold mb-8"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="bg-gradient-to-r from-green-400 via-emerald-500 to-green-600 bg-clip-text text-transparent">
                Empowering Transparency
              </span>
              <br />
              <span className="text-white">in Agri Supply Chains</span>
            </motion.h1>

            <motion.p 
              className="text-xl md:text-2xl text-white/80 mb-12 max-w-3xl mx-auto"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              Built on blockchain technology to ensure trust, transparency, and traceability 
              from farm to table. Connect your wallet to get started.
            </motion.p>

            <motion.div 
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              <motion.button
                onClick={() => navigate('/tracker')}
                className="bg-gradient-to-r from-blue-500 to-green-600 hover:from-blue-600 hover:to-green-700 text-white px-8 py-4 rounded-xl font-semibold shadow-lg flex items-center gap-2 transition-all duration-300"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Search className="w-5 h-5" />
                Track Product
              </motion.button>
            </motion.div>
          </div>

          {/* Features Grid */}
          <motion.div 
            className="grid md:grid-cols-3 gap-8 mt-20"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 text-center"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.7 + index * 0.1 }}
                whileHover={{ scale: 1.05, y: -10 }}
              >
                <feature.icon className="w-12 h-12 text-green-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-white/70">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute -top-40 -right-40 w-80 h-80 bg-green-500/20 rounded-full blur-3xl"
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