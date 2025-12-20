import { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import { Product } from '../types';

interface ProductHistoryProps {
  product: Product;
}

interface HistoryEvent {
  date: string;
  title: string;
  description: string;
  status: 'completed' | 'pending' | 'error';
}

export function ProductHistory({ product }: ProductHistoryProps) {
  const [isOpen, setIsOpen] = useState(false);

  // In a real application, this data would come from the blockchain
  // For now, we'll generate mock history based on the product state
  const generateProductHistory = (product: Product): HistoryEvent[] => {
    const history: HistoryEvent[] = [];
    
    // Creation event - always present
    history.push({
      date: '2023-05-10',
      title: 'Product Created',
      description: `Created by Farmer (${product.farmer.slice(0, 6)}...)`,
      status: 'completed'
    });
    
    // Transfer to manufacturer - if state >= 1
    if (product.state >= 1) {
      history.push({
        date: '2023-05-15',
        title: 'Transferred to Manufacturer',
        description: `Received by Manufacturer (${product.manufacturer?.slice(0, 6) || 'Unknown'}...)`,
        status: 'completed'
      });
    }
    
    // Transfer to distributor - if state >= 2
    if (product.state >= 2) {
      history.push({
        date: '2023-05-20',
        title: 'Transferred to Distributor',
        description: `Shipped by Distributor (${product.distributor?.slice(0, 6) || 'Unknown'}...)`,
        status: 'completed'
      });
    }
    
    // Transfer to retailer - if state >= 3
    if (product.state >= 3) {
      history.push({
        date: '2023-05-25',
        title: 'Transferred to Retailer',
        description: `Available at Retailer (${product.retailer?.slice(0, 6) || 'Unknown'}...)`,
        status: 'completed'
      });
    }
    
    // Sold to consumer - if state >= 4
    if (product.state >= 4) {
      history.push({
        date: '2023-05-30',
        title: 'Sold to Consumer',
        description: `Purchased by Consumer (${product.consumer?.slice(0, 6) || 'Unknown'}...)`,
        status: 'completed'
      });
    }
    
    // Delivered to consumer - if state >= 5
    if (product.state >= 5) {
      history.push({
        date: '2023-06-01',
        title: 'Delivered to Consumer',
        description: 'Product successfully delivered',
        status: 'completed'
      });
    }
    
    return history;
  };

  const history = generateProductHistory(product);

  return (
    <div className="mt-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-sm font-medium transition-colors"
        style={{ color: '#81C784' }}
        onMouseEnter={(e) => e.currentTarget.style.color = '#4CAF50'}
        onMouseLeave={(e) => e.currentTarget.style.color = '#81C784'}
      >
        <Clock className="w-4 h-4" />
        {isOpen ? 'Hide Product History' : 'View Product History'}
      </button>
      
      {isOpen && (
        <motion.div
          className="mt-4 rounded-lg p-4"
          style={{
            background: 'rgba(255, 255, 255, 0.10)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.18)'
          }}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h4 className="text-lg font-semibold mb-4" style={{ color: '#FFFFFF' }}>Product Journey</h4>
          
          <div className="space-y-4">
            {history.map((event, index) => (
              <div key={index} className="relative">
                {/* Connector Line */}
                {index < history.length - 1 && (
                  <div className="absolute left-3.5 top-6 bottom-0 w-0.5 bg-white/20" />
                )}
                
                <div className="flex gap-3">
                  {/* Status Icon */}
                  <div 
                    className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      background: event.status === 'completed' ? 'rgba(129, 199, 132, 0.25)' : 
                                  event.status === 'error' ? 'rgba(239, 83, 80, 0.25)' : 
                                  'rgba(255, 193, 7, 0.25)'
                    }}
                  >
                    {event.status === 'completed' ? (
                      <CheckCircle className="w-4 h-4" style={{ color: '#81C784' }} />
                    ) : event.status === 'error' ? (
                      <AlertTriangle className="w-4 h-4" style={{ color: '#EF5350' }} />
                    ) : (
                      <Clock className="w-4 h-4" style={{ color: '#FFC107' }} />
                    )}
                  </div>
                  
                  {/* Event Details */}
                  <div>
                    <div className="flex items-center gap-2">
                      <h5 className="font-medium" style={{ color: '#FFFFFF' }}>{event.title}</h5>
                      <span className="text-xs" style={{ color: 'rgba(255,255,255,0.6)' }}>{event.date}</span>
                    </div>
                    <p className="text-sm" style={{ color: '#CFE8DC' }}>{event.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}