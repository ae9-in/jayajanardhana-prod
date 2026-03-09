
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import HomePage from '../pages/HomePage';
import AboutPage from '../pages/AboutPage';
import CatalogPage from '../pages/CatalogPage';
import RegisterPage from '../pages/RegisterPage';
import LoginPage from '../pages/LoginPage';
import Dashboard from '../pages/Dashboard';
import MarginsPage from '../pages/MarginsPage';
import PaymentPage from '../pages/PaymentPage';
import AddressPage from '../pages/AddressPage';
import OrderHistoryPage from '../pages/OrderHistoryPage';

const AppRoutes: React.FC = () => {
  const { user, isLoading } = useAuth();

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="min-h-[90vh] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border border-[#C5A059] border-t-transparent"></div>
          <p className="mt-4 text-[#C5A059]">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/catalog" element={<CatalogPage />} />
      
      {/* Auth Routes - Redirects handled in components */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      
      {/* Payment Flow - Public (for guest checkout) */}
      <Route path="/cart" element={<Dashboard />} />
      <Route path="/address" element={<AddressPage />} />
      <Route path="/payment" element={<PaymentPage />} />
      
      {/* Protected Member Routes */}
      <Route path="/dashboard" element={<ProtectedRoute element={<Dashboard />} />} />
      <Route path="/margins" element={<ProtectedRoute element={<MarginsPage />} />} />
      <Route path="/order-history" element={<ProtectedRoute element={<OrderHistoryPage />} />} />
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
