import React, { useState, useEffect } from 'react';
import { Building, Clock, Edit3, Plus, Save, LogOut, Users, X } from 'lucide-react';
import { vendorAPI, authAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const VendorAdminPanel = () => {
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [newSlotTime, setNewSlotTime] = useState('');
  const [landingPage, setLandingPage] = useState({ logo: '', text: '', pricing: [] });
  const [newPricing, setNewPricing] = useState({ name: '', price: '' });
  const [loading, setLoading] = useState(false);
  const [businessName, setBusinessName] = useState('');
  const { logout } = useAuth();

  useEffect(() => {
    fetchBusinessName();
  }, []);

  useEffect(() => {
    if (businessName) {
      fetchData();
    }
  }, [businessName]);

  const fetchBusinessName = async () => {
    try {
      const response = await authAPI.getMe();
      setBusinessName(response.data.business_name);
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to fetch business name');
    }
  };

  const fetchData = async () => {
    if (!businessName) return;
    setLoading(true);
    try {
      const [slotsResponse, bookingsResponse, landingResponse] = await Promise.all([
        vendorAPI.getSlots(businessName),
        vendorAPI.getBookings(businessName),
        vendorAPI.getLandingPage(businessName),
      ]);
      setSlots(slotsResponse.data);
      setBookings(bookingsResponse.data);
      setLandingPage(landingResponse.data);
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const addSlot = async () => {
    if (!newSlotTime || !businessName) return;
    setLoading(true);
    try {
      const response = await vendorAPI.addSlot(businessName, { time: newSlotTime });
      setSlots([...slots, response.data]);
      setNewSlotTime('');
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to add slot');
    } finally {
      setLoading(false);
    }
  };

  const addPricing = () => {
    if (newPricing.name && newPricing.price) {
      setLandingPage({
        ...landingPage,
        pricing: [...landingPage.pricing, newPricing],
      });
      setNewPricing({ name: '', price: '' });
    } else {
      alert('Please fill in both name and price');
    }
  };

  const saveLandingPage = async () => {
    if (!businessName) return;
    setLoading(true);
    try {
      await vendorAPI.updateLandingPage(businessName, landingPage);
      alert('Landing page updated successfully');
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to update landing page');
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this booking? The customer will be notified.')) {
      return;
    }
    setLoading(true);
    try {
      await vendorAPI.cancelBooking(bookingId);
      alert('Booking cancelled successfully');
      // Refresh bookings
      const bookingsResponse = await vendorAPI.getBookings(businessName);
      setBookings(bookingsResponse.data);
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to cancel booking');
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
              <h1 className="text-3xl font-bold text-gray-900">Vendor Dashboard</h1>
              <p className="text-gray-600 mt-2">Welcome, {businessName || 'Business Owner'}!</p>
              {businessName && (
                <a 
                  href={`http://localhost:8000/api/public/${businessName}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-blue-600 hover:text-blue-700 text-sm font-medium mt-2"
                >
                  <Building className="w-4 h-4 mr-1" />
                  View Public Landing Page
                </a>
              )}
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

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Booking Management */}
            <div className="bg-purple-50 rounded-xl p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <Users className="w-6 h-6 text-purple-600 mr-2" />
                Booking Management
              </h2>
              
              <div className="space-y-3">
                {loading ? (
                  <p className="text-gray-600">Loading bookings...</p>
                ) : bookings.length === 0 ? (
                  <p className="text-gray-600">No bookings found</p>
                ) : (
                  bookings.map(booking => (
                    <div key={booking.id} className="bg-white rounded-lg p-4 shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="font-medium text-gray-900">{booking.customer_name}</p>
                          <p className="text-sm text-gray-600">{booking.customer_email}</p>
                        </div>
                        <span className={`text-sm px-2 py-1 rounded-full ${booking.cancelled ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {booking.cancelled ? 'Cancelled' : 'Active'}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 mb-3">
                        <p><strong>Time:</strong> {booking.slot_time}</p>
                        <p><strong>Booking ID:</strong> {booking.id}</p>
                        <p><strong>Created:</strong> {new Date(booking.created_at).toLocaleString()}</p>
                        {booking.cancelled && (
                          <p><strong>Cancelled:</strong> {new Date(booking.cancelled_at).toLocaleString()}</p>
                        )}
                      </div>
                      {!booking.cancelled && (
                        <button
                          onClick={() => cancelBooking(booking.id)}
                          disabled={loading}
                          className="w-full bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 flex items-center justify-center space-x-2 disabled:opacity-50"
                        >
                          <X className="w-4 h-4" />
                          <span>Cancel Booking</span>
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Slot Management */}
            <div className="bg-blue-50 rounded-xl p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <Clock className="w-6 h-6 text-blue-600 mr-2" />
                Manage Time Slots
              </h2>
              
              <div className="flex space-x-2 mb-6">
                <input
                  type="datetime-local"
                  value={newSlotTime}
                  onChange={(e) => setNewSlotTime(e.target.value)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={loading}
                />
                <button
                  onClick={addSlot}
                  disabled={loading}
                  className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 flex items-center space-x-2 disabled:opacity-50"
                >
                  <Plus className="w-5 h-5" />
                  <span>Add</span>
                </button>
              </div>

              <div className="space-y-3">
                {loading ? (
                  <p className="text-gray-600">Loading slots...</p>
                ) : (
                  slots.map(slot => (
                    <div key={slot.id} className="bg-white rounded-lg p-4 flex items-center justify-between shadow-sm">
                      <div>
                        <p className="font-medium text-gray-900">{slot.time}</p>
                        <span className={`text-sm px-2 py-1 rounded-full ${slot.booked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {slot.booked ? 'Booked' : 'Available'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Landing Page Management */}
            <div className="bg-green-50 rounded-xl p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <Edit3 className="w-6 h-6 text-green-600 mr-2" />
                Landing Page Settings
              </h2>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Logo URL</label>
                  <input
                    type="text"
                    placeholder="https://example.com/logo.png"
                    value={landingPage.logo}
                    onChange={(e) => setLandingPage({ ...landingPage, logo: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                    disabled={loading}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Welcome Text</label>
                  <textarea
                    placeholder="Welcome message for your customers"
                    value={landingPage.text}
                    onChange={(e) => setLandingPage({ ...landingPage, text: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 h-24 resize-none"
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Pricing</h3>
                <div className="flex space-x-2 mb-4">
                  <input
                    type="text"
                    placeholder="Service name"
                    value={newPricing.name}
                    onChange={(e) => setNewPricing({ ...newPricing, name: e.target.value })}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                    disabled={loading}
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={newPricing.price}
                    onChange={(e) => setNewPricing({ ...newPricing, price: e.target.value })}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                    disabled={loading}
                  />
                  <button
                    onClick={addPricing}
                    disabled={loading}
                    className="bg-green-600 text-white px-3 py-2 rounded-xl hover:bg-green-700 disabled:opacity-50"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="space-y-2">
                  {landingPage.pricing.map((item, index) => (
                    <div key={index} className="bg-white rounded-lg p-3 flex justify-between items-center shadow-sm">
                      <span className="font-medium text-gray-900">{item.name}</span>
                      <span className="text-green-600 font-semibold">${item.price}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={saveLandingPage}
                disabled={loading}
                className="w-full bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                <Save className="w-5 h-5" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorAdminPanel; 