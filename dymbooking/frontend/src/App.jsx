import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import SuperAdminPanel from './components/SuperAdminPanel';
import VendorAdminPanel from './components/VendorAdminPanel';
import BookingPage from './components/BookingPage';

const AppContent = () => {
  const { user, loading } = useAuth();
  const [page, setPage] = useState('login');

  // Show loading screen while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If user is logged in, show appropriate dashboard
  if (user) {
    if (user.role === 'super') {
      return <SuperAdminPanel />;
    } else {
      return <VendorAdminPanel />;
    }
  }

  // If not logged in, show auth pages
  switch (page) {
    case 'register':
      return <Register onPageChange={setPage} />;
    case 'booking':
      return <BookingPage />;
    default:
      return <Login onPageChange={setPage} />;
  }
};

const App = () => {
    return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;