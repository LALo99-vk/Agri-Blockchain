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
            className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-white/40"
          />
        </div>
        
        <motion.button
          onClick={() => setShowFilters(!showFilters)}
          className={`p-2 rounded-lg ${showFilters ? 'bg-white/20' : 'bg-white/10'} hover:bg-white/20 transition-colors`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Filter className="h-5 w-5 text-white" />
        </motion.button>
      </div>
      
      {showFilters && (
        <motion.div 
          className="mt-2 p-3 bg-white/10 backdrop-blur-md rounded-lg border border-white/20"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
        >
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleFilterChange(null)}
              className={`px-3 py-1 rounded-full text-sm ${filterState === null ? 'bg-white/30 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'} transition-colors`}
            >
              All States
            </button>
            
            {stateOptions.map(option => (
              <button
                key={option.value}
                onClick={() => handleFilterChange(option.value)}
                className={`px-3 py-1 rounded-full text-sm ${filterState === option.value ? 'bg-white/30 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'} transition-colors`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </motion.div>
      )}
      
      {(searchTerm || filterState !== null) && (
        <div className="mt-2 text-sm text-white/70">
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
            className="ml-2 text-blue-400 hover:text-blue-300"
          >
            Clear
          </button>
        </div>
      )}
    </motion.div>
  );
}