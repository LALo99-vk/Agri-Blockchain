import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect, useState } from 'react';
import { Landing } from './pages/Landing';
import { ProductTracker } from './pages/ProductTracker';
import { UnassignedUser } from './pages/UnassignedUser';
import { FarmerDashboard } from './pages/dashboards/FarmerDashboard';
import { ManufacturerDashboard } from './pages/dashboards/ManufacturerDashboard';
import { DistributorDashboard } from './pages/dashboards/DistributorDashboard';
import { RetailerDashboard } from './pages/dashboards/RetailerDashboard';
import { ConsumerDashboard } from './pages/dashboards/ConsumerDashboard';
import { AdminDashboard } from './pages/dashboards/AdminDashboard';
import { useWalletStore } from './store/walletStore';
import { Role } from './types';

function ProtectedRoute({ 
  children, 
  requiredRole,
  allowUnassigned = false
}: { 
  children: React.ReactNode; 
  requiredRole?: Role;
  allowUnassigned?: boolean;
}) {
  const { isConnected, role, initialize } = useWalletStore();
  const location = useLocation();
  const [isInitializing, setIsInitializing] = useState(true);
  
  // Check if this is a dashboard route
  const isDashboardRoute = ['/farmer', '/manufacturer', '/distributor', '/retailer', '/consumer', '/admin', '/unassigned'].includes(location.pathname);
  
  // Check if wallet was previously connected (for refresh scenarios)
  const hasStoredWallet = () => {
    try {
      const stored = localStorage.getItem('wallet_storage');
      return stored !== null;
    } catch {
      return false;
    }
  };
  
  useEffect(() => {
    // Try to reconnect on mount if on dashboard route
    const tryReconnect = async () => {
      if (isDashboardRoute && (!isConnected || hasStoredWallet())) {
        setIsInitializing(true);
        await initialize();
        // Small delay to allow reconnection
        setTimeout(() => setIsInitializing(false), 1000);
      } else {
        setIsInitializing(false);
      }
    };
    
    tryReconnect();
  }, [isDashboardRoute, initialize]);
  
  // If on dashboard route and has stored wallet, allow access while reconnecting
  if (isDashboardRoute && hasStoredWallet() && !isConnected && isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800">
        <div className="text-white text-center">
          <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p>Reconnecting wallet...</p>
        </div>
      </div>
    );
  }
  
  // If on dashboard route and has stored wallet, allow access (reconnection will happen in background)
  if (isDashboardRoute && hasStoredWallet()) {
    return <>{children}</>;
  }
  
  // For non-dashboard routes, check connection
  if (!isConnected) {
    return <Navigate to="/" replace />;
  }
  
  // Allow unassigned users for specific routes (like /unassigned)
  if (allowUnassigned && role === Role.None) {
    return <>{children}</>;
  }
  
  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
}

function AppContent() {
  const { initialize } = useWalletStore();

  useEffect(() => {
    // Initialize wallet connection on app load
    initialize();
  }, [initialize]);

  return null;
}

function App() {
  return (
    <Router>
      <div className="App">
        <AppContent />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/tracker" element={<ProductTracker />} />
          <Route 
            path="/unassigned" 
            element={
              <ProtectedRoute allowUnassigned={true}>
                <UnassignedUser />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/farmer" 
            element={
              <ProtectedRoute requiredRole={Role.Farmer}>
                <FarmerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/manufacturer" 
            element={
              <ProtectedRoute requiredRole={Role.Manufacturer}>
                <ManufacturerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/distributor" 
            element={
              <ProtectedRoute requiredRole={Role.Distributor}>
                <DistributorDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/retailer" 
            element={
              <ProtectedRoute requiredRole={Role.Retailer}>
                <RetailerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/consumer" 
            element={
              <ProtectedRoute requiredRole={Role.Consumer}>
                <ConsumerDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute requiredRole={Role.Admin}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1f2937',
              color: '#fff',
              border: '1px solid #374151',
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;