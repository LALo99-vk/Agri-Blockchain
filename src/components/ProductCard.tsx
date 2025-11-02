import { motion } from 'framer-motion';
import { Product, ProductState } from '../types';
import { Clock, User, Package, Truck, Store, ShoppingCart, CheckCircle } from 'lucide-react';
import { ProductHistory } from './ProductHistory';

interface ProductCardProps {
  product: Product;
  actions?: React.ReactNode;
}

export function ProductCard({ product, actions }: ProductCardProps) {
  const getStateInfo = (state: ProductState) => {
    const states = [
      { name: 'Created', icon: Package, color: 'text-blue-500' },
      { name: 'To Manufacturer', icon: User, color: 'text-orange-500' },
      { name: 'To Distributor', icon: Truck, color: 'text-purple-500' },
      { name: 'To Retailer', icon: Store, color: 'text-indigo-500' },
      { name: 'Sold', icon: ShoppingCart, color: 'text-green-500' },
      { name: 'Delivered', icon: CheckCircle, color: 'text-emerald-500' }
    ];
    return states[state] || states[0];
  };

  const stateInfo = getStateInfo(product.state);
  const StateIcon = stateInfo.icon;

  return (
    <motion.div
      className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 shadow-lg"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-white mb-1">{product.name}</h3>
          <p className="text-white/60 text-sm">ID: #{product.id}</p>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 ${stateInfo.color}`}>
          <StateIcon className="w-4 h-4" />
          <span className="text-sm font-medium">{stateInfo.name}</span>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-white/80">
          <User className="w-4 h-4" />
          <span className="text-sm">Farmer: {product.farmer.slice(0, 10)}...</span>
        </div>
        <div className="flex items-center gap-2 text-white/80">
          <Clock className="w-4 h-4" />
          <span className="text-sm">
            Created: {new Date(product.createdAt * 1000).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Product History */}
      <ProductHistory product={product} />

      {actions && (
        <div className="flex gap-2 mt-4">
          {actions}
        </div>
      )}
    </motion.div>
  );
}