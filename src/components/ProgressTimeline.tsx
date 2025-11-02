import { motion } from 'framer-motion';
import { ProductState } from '../types';
import { Package, User, Truck, Store, ShoppingCart, CheckCircle } from 'lucide-react';

interface ProgressTimelineProps {
  currentState: ProductState;
}

export function ProgressTimeline({ currentState }: ProgressTimelineProps) {
  const steps = [
    { name: 'Created', icon: Package, state: ProductState.Created },
    { name: 'To Manufacturer', icon: User, state: ProductState.ToManufacturer },
    { name: 'To Distributor', icon: Truck, state: ProductState.ToDistributor },
    { name: 'To Retailer', icon: Store, state: ProductState.ToRetailer },
    { name: 'Sold', icon: ShoppingCart, state: ProductState.Sold },
    { name: 'Delivered', icon: CheckCircle, state: ProductState.Delivered },
  ];

  return (
    <div className="flex items-center justify-between relative">
      {/* Progress line */}
      <div className="absolute top-1/2 left-0 w-full h-0.5 bg-white/20 -z-10" />
      <motion.div 
        className="absolute top-1/2 left-0 h-0.5 bg-gradient-to-r from-green-500 to-emerald-500 -z-10"
        initial={{ width: 0 }}
        animate={{ width: `${(currentState / (steps.length - 1)) * 100}%` }}
        transition={{ duration: 1, delay: 0.5 }}
      />

      {steps.map((step, index) => {
        const isCompleted = currentState >= step.state;
        const isCurrent = currentState === step.state;
        const StepIcon = step.icon;

        return (
          <motion.div
            key={step.name}
            className="flex flex-col items-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <motion.div
              className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                isCompleted
                  ? 'bg-green-500 border-green-500 text-white'
                  : isCurrent
                  ? 'bg-white/20 border-white text-white animate-pulse'
                  : 'bg-white/10 border-white/30 text-white/50'
              }`}
              whileHover={{ scale: 1.1 }}
            >
              <StepIcon className="w-5 h-5" />
            </motion.div>
            <span className={`text-xs mt-2 text-center ${
              isCompleted ? 'text-green-400' : isCurrent ? 'text-white' : 'text-white/50'
            }`}>
              {step.name}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}