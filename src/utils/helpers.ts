import { ProductState, Role } from '../types';

export const formatAddress = (address: string): string => {
  if (!address || address === '0x0000000000000000000000000000000000000000') {
    return 'Not assigned';
  }
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const formatDate = (timestamp: number): string => {
  return new Date(timestamp * 1000).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getStateName = (state: ProductState): string => {
  const stateNames = [
    'Created',
    'To Manufacturer',
    'To Distributor', 
    'To Retailer',
    'Sold',
    'Delivered'
  ];
  return stateNames[state] || 'Unknown';
};

export const getRoleName = (role: Role): string => {
  const roleNames = [
    'None',
    'Farmer',
    'Manufacturer',
    'Distributor',
    'Retailer',
    'Consumer',
    'Admin'
  ];
  return roleNames[role] || 'Unknown';
};

export const getStateColor = (state: ProductState): string => {
  const colors = [
    'text-blue-500',    // Created
    'text-orange-500',  // To Manufacturer
    'text-purple-500',  // To Distributor
    'text-indigo-500',  // To Retailer
    'text-green-500',   // Sold
    'text-emerald-500'  // Delivered
  ];
  return colors[state] || 'text-gray-500';
};

export const getRoleColor = (role: Role): string => {
  const colors = [
    'text-gray-500',    // None
    'text-green-500',   // Farmer
    'text-orange-500',  // Manufacturer
    'text-blue-500',    // Distributor
    'text-purple-500',  // Retailer
    'text-emerald-500', // Consumer
    'text-yellow-500'   // Admin
  ];
  return colors[role] || 'text-gray-500';
};

export const isValidEthereumAddress = (address: string): boolean => {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};

export const shortenTransactionHash = (hash: string): string => {
  return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
};

export const getProgressPercentage = (currentState: ProductState): number => {
  return (currentState / 5) * 100; // 5 is the max state (Delivered)
};

export const canTransferProduct = (currentState: ProductState, userRole: Role): boolean => {
  switch (userRole) {
    case Role.Farmer:
      return currentState === ProductState.Created;
    case Role.Manufacturer:
      return currentState === ProductState.ToManufacturer;
    case Role.Distributor:
      return currentState === ProductState.ToDistributor;
    case Role.Retailer:
      return currentState === ProductState.ToRetailer;
    case Role.Consumer:
      return currentState === ProductState.Sold;
    default:
      return false;
  }
};