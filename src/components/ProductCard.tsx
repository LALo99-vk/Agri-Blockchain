import { motion } from 'framer-motion';
import { Product, ProductState } from '../types';
import { Clock, User, Package, Truck, Store, ShoppingCart, CheckCircle, MapPin } from 'lucide-react';
import { ProductHistory } from './ProductHistory';
import { ProductTransactionHistory } from './ProductTransactionHistory';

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

  // Get current handler based on product state
  const getCurrentHandler = () => {
    const zeroAddress = '0x0000000000000000000000000000000000000000';
    
    switch (product.state) {
      case ProductState.Created:
        return { role: 'Farmer', address: product.farmer, icon: User };
      case ProductState.ToManufacturer:
        return product.manufacturer !== zeroAddress 
          ? { role: 'Manufacturer', address: product.manufacturer, icon: Package }
          : { role: 'Farmer', address: product.farmer, icon: User };
      case ProductState.ToDistributor:
        return product.distributor !== zeroAddress
          ? { role: 'Distributor', address: product.distributor, icon: Truck }
          : product.manufacturer !== zeroAddress
          ? { role: 'Manufacturer', address: product.manufacturer, icon: Package }
          : { role: 'Farmer', address: product.farmer, icon: User };
      case ProductState.ToRetailer:
        return product.retailer !== zeroAddress
          ? { role: 'Retailer', address: product.retailer, icon: Store }
          : product.distributor !== zeroAddress
          ? { role: 'Distributor', address: product.distributor, icon: Truck }
          : { role: 'Manufacturer', address: product.manufacturer, icon: Package };
      case ProductState.Sold:
        return product.consumer !== zeroAddress
          ? { role: 'Consumer', address: product.consumer, icon: ShoppingCart }
          : { role: 'Retailer', address: product.retailer, icon: Store };
      case ProductState.Delivered:
        return product.consumer !== zeroAddress
          ? { role: 'Consumer', address: product.consumer, icon: CheckCircle }
          : { role: 'Retailer', address: product.retailer, icon: Store };
      default:
        return { role: 'Farmer', address: product.farmer, icon: User };
    }
  };

  const currentHandler = getCurrentHandler();
  const CurrentHandlerIcon = currentHandler.icon;

  return (
    <motion.div
      className="shadow-lg"
      style={{
        background: 'rgba(255, 255, 255, 0.10)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.18)',
        borderRadius: '16px',
        padding: '20px'
      }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, y: -5 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold mb-1" style={{ color: '#FFFFFF' }}>{product.name}</h3>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>ID: #{product.id}</p>
        </div>
        <div 
          className="flex items-center gap-2 px-3 py-1 rounded-full"
          style={{
            background: 'rgba(129, 199, 132, 0.25)',
            color: '#C8E6C9'
          }}
        >
          <StateIcon className="w-4 h-4" />
          <span className="text-sm font-medium">{stateInfo.name}</span>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2" style={{ color: '#CFE8DC' }}>
          <User className="w-4 h-4" />
          <span className="text-sm">Farmer: {product.farmer.slice(0, 10)}...</span>
        </div>
        <div className="flex items-center gap-2" style={{ color: '#CFE8DC' }}>
          <Clock className="w-4 h-4" />
          <span className="text-sm">
            Created: {new Date(product.createdAt * 1000).toLocaleDateString()}
          </span>
        </div>
        <div 
          className="flex items-center gap-2 rounded-lg px-3 py-2 mt-3"
          style={{
            background: 'rgba(255, 255, 255, 0.08)',
            color: '#FFFFFF'
          }}
        >
          <MapPin className="w-4 h-4" style={{ color: '#81C784' }} />
          <span className="text-sm font-medium">
            Currently With: <span className="font-semibold" style={{ color: '#81C784' }}>{currentHandler.role}</span>
          </span>
        </div>
        <div className="flex items-center gap-2 ml-7" style={{ color: 'rgba(255,255,255,0.6)' }}>
          <CurrentHandlerIcon className="w-3 h-3" />
          <span 
            className="text-xs font-mono"
            style={{ wordBreak: 'break-all', overflowWrap: 'anywhere' }}
          >
            {currentHandler.address.slice(0, 12)}...{currentHandler.address.slice(-8)}
          </span>
        </div>
      </div>

      {/* Product History */}
      <ProductHistory product={product} />

      {/* Transaction History */}
      <ProductTransactionHistory productId={product.id} productName={product.name} />

      {actions && (
        <div className="flex gap-2 mt-4">
          {actions}
        </div>
      )}
    </motion.div>
  );
}