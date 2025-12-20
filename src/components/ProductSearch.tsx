import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter } from 'lucide-react';
import { Product } from '../types';

interface ProductSearchProps {
  products: Product[];
  onFilteredProductsChange: (filteredProducts: Product[]) => void;
}

export function ProductSearch({ products, onFilteredProductsChange }: ProductSearchProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterState, setFilterState] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    applyFilters(term, filterState);
  };

  const handleFilterChange = (state: number | null) => {
    setFilterState(state);
    setShowFilters(false);
    applyFilters(searchTerm, state);
  };

  const applyFilters = (term: string, state: number | null) => {
    let filtered = [...products];
    
    // Apply search term filter
    if (term) {
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(term.toLowerCase()) || 
        product.id.toString().includes(term)
      );
    }
    
    // Apply state filter
    if (state !== null) {
      filtered = filtered.filter(product => product.state === state);
    }
    
    onFilteredProductsChange(filtered);
  };

  const stateOptions = [
    { value: 0, label: 'Created' },
    { value: 1, label: 'To Manufacturer' },
    { value: 2, label: 'To Distributor' },
    { value: 3, label: 'To Retailer' },
    { value: 4, label: 'Sold' },
    { value: 5, label: 'Delivered' }
  ];

  return (
    <motion.div 
      className="mb-6"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-white/50" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search products by name or ID..."
            className="w-full pl-10 pr-4 py-2 rounded-lg transition-colors"
            style={{
              background: 'rgba(255, 255, 255, 0.10)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              color: '#FFFFFF'
            }}
          />
        </div>
        
        <motion.button
          onClick={() => setShowFilters(!showFilters)}
          className="p-2 rounded-lg transition-colors"
          style={{
            background: showFilters ? 'rgba(255, 255, 255, 0.20)' : 'rgba(255, 255, 255, 0.10)',
            border: '1px solid rgba(255, 255, 255, 0.18)'
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Filter className="h-5 w-5" style={{ color: '#FFFFFF' }} />
        </motion.button>
      </div>
      
      {showFilters && (
        <motion.div 
          className="mt-2 p-3 rounded-lg"
          style={{
            background: 'rgba(255, 255, 255, 0.10)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255, 255, 255, 0.18)'
          }}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleFilterChange(null)}
              className="px-3 py-1 rounded-full text-sm transition-colors"
              style={{
                background: filterState === null ? 'rgba(129, 199, 132, 0.25)' : 'rgba(255, 255, 255, 0.10)',
                color: filterState === null ? '#C8E6C9' : 'rgba(255,255,255,0.7)',
                border: '1px solid rgba(255, 255, 255, 0.18)'
              }}
            >
              All States
            </button>
            
            {stateOptions.map(option => (
              <button
                key={option.value}
                onClick={() => handleFilterChange(option.value)}
                className="px-3 py-1 rounded-full text-sm transition-colors"
                style={{
                  background: filterState === option.value ? 'rgba(129, 199, 132, 0.25)' : 'rgba(255, 255, 255, 0.10)',
                  color: filterState === option.value ? '#C8E6C9' : 'rgba(255,255,255,0.7)',
                  border: '1px solid rgba(255, 255, 255, 0.18)'
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </motion.div>
      )}
      
      {(searchTerm || filterState !== null) && (
        <div className="mt-2 text-sm" style={{ color: '#CFE8DC' }}>
          <span>
            {filterState !== null ? `Filtering by: ${stateOptions.find(o => o.value === filterState)?.label}` : ''}
            {searchTerm && filterState !== null ? ' | ' : ''}
            {searchTerm ? `Searching for: "${searchTerm}"` : ''}
          </span>
          <button 
            onClick={() => {
              setSearchTerm('');
              setFilterState(null);
              onFilteredProductsChange(products);
            }}
            className="ml-2 transition-colors"
            style={{ color: '#81C784' }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#4CAF50'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#81C784'}
          >
            Clear
          </button>
        </div>
      )}
    </motion.div>
  );
}