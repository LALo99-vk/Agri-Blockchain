import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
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
  const { isConnected, role } = useWalletStore();
  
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

function App() {
  return (
    <Router>
      <div className="App">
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