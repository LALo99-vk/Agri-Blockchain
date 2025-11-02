import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Home, Search, LogOut } from 'lucide-react';
import { WalletConnection } from './WalletConnection';
import { useWalletStore } from '../store/walletStore';

interface LayoutProps {
  children: ReactNode;
  title?: string;
  showNavigation?: boolean;
}

export function Layout({ children, title, showNavigation = true }: LayoutProps) {
  const navigate = useNavigate();
  const { disconnect, isConnected } = useWalletStore();

  const handleDisconnect = () => {
    disconnect();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800">
      {showNavigation && (
        <motion.nav 
          className="bg-white/10 backdrop-blur-md border-b border-white/20"
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <motion.div 
                className="flex items-center cursor-pointer"
                onClick={() => navigate('/')}
                whileHover={{ scale: 1.05 }}
              >
                <span className="text-2xl font-bold bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent">
                  🌾 AgriSupplyChain
                </span>
              </motion.div>

              <div className="flex items-center gap-4">
                {isConnected && (
                  <div className="flex items-center gap-2">
                    <motion.button
                      onClick={() => navigate('/')}
                      className="text-white/80 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
                      whileHover={{ scale: 1.1 }}
                    >
                      <Home className="w-5 h-5" />
                    </motion.button>
                    <motion.button
                      onClick={() => navigate('/tracker')}
                      className="text-white/80 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
                      whileHover={{ scale: 1.1 }}
                    >
                      <Search className="w-5 h-5" />
                    </motion.button>
                    <motion.button
                      onClick={handleDisconnect}
                      className="text-white/80 hover:text-red-400 p-2 rounded-lg hover:bg-white/10 transition-colors"
                      whileHover={{ scale: 1.1 }}
                    >
                      <LogOut className="w-5 h-5" />
                    </motion.button>
                  </div>
                )}
                <WalletConnection />
              </div>
            </div>
          </div>
        </motion.nav>
      )}

      <main className="relative">
        {title && (
          <motion.div 
            className="text-center py-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-4xl font-bold text-white mb-2">{title}</h1>
          </motion.div>
        )}
        {children}
      </main>
    </div>
  );
}