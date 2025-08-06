import React, { useState, useEffect } from 'react';
import { Building, LogOut } from 'lucide-react';
import { businessAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const SuperAdminPanel = () => {
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(false);
  const { logout } = useAuth();

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const fetchBusinesses = async () => {
    setLoading(true);
    try {
      const response = await businessAPI.getBusinesses();
      setBusinesses(response.data);
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to fetch businesses');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (id, is_active) => {
    setLoading(true);
    try {
      await businessAPI.toggleBusinessStatus({ id, is_active: !is_active });
      setBusinesses(businesses.map(b => (b.id === id ? { ...b, is_active: !is_active } : b)));
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to toggle business status');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Super Admin Panel</h1>
              <p className="text-gray-600 mt-2">Manage all businesses and their status</p>
            </div>
            <button
              onClick={handleLogout}
              disabled={loading}
              className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl transition-colors disabled:opacity-50"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>

          <div className="bg-gray-50 rounded-xl p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Business Management</h2>
            {loading ? (
              <p className="text-gray-600">Loading businesses...</p>
            ) : (
              <div className="space-y-4">
                {businesses.map(business => (
                  <div key={business.id} className="bg-white rounded-xl p-4 flex items-center justify-between shadow-sm border border-gray-100">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <Building className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{business.name}</h3>
                        <p className="text-gray-600 text-sm">{business.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${business.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {business.is_active ? 'Active' : 'Inactive'}
                      </span>
                      <button
                        onClick={() => handleToggleActive(business.id, business.is_active)}
                        className={`px-4 py-2 rounded-xl font-medium transition-colors ${business.is_active 
                          ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                          : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
                        disabled={loading}
                      >
                        {business.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminPanel; 