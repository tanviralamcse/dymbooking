import React, { useState, useEffect } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { publicAPI } from '../services/api';

const BookingPage = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [businessName, setBusinessName] = useState('mybusiness'); // Default business

  useEffect(() => {
    fetchSlots();
  }, []);

  const fetchSlots = async () => {
    setLoading(true);
    try {
      const response = await publicAPI.getPublicSlots(businessName);
      setSlots(response.data.slots);
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to fetch slots');
    } finally {
      setLoading(false);
    }
  };

  const bookSlot = async (slotId) => {
    const customerName = prompt('Enter your name:');
    const customerEmail = prompt('Enter your email:');
    
    if (!customerName || !customerEmail) {
      alert('Please provide both name and email');
      return;
    }

    setLoading(true);
    try {
      await publicAPI.bookPublicSlot(businessName, {
        slot_id: slotId,
        customer_name: customerName,
        customer_email: customerEmail,
      });
      alert('Booking successful! Check your email for confirmation.');
      fetchSlots(); // Refresh slots
    } catch (error) {
      alert(error.response?.data?.error || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <Calendar className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Book Your Appointment</h1>
            <p className="text-gray-600">Select an available time slot</p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Business</label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter business name"
            />
            <button
              onClick={fetchSlots}
              className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700"
            >
              Load Slots
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-600">Loading available slots...</p>
            </div>
          ) : slots.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No available slots found</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {slots.map(slot => (
                <div key={slot.id} className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <Clock className="w-6 h-6 text-blue-600" />
                    <span className="text-sm text-gray-500">Available</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {new Date(slot.time).toLocaleDateString()}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {new Date(slot.time).toLocaleTimeString()}
                  </p>
                  <button
                    onClick={() => bookSlot(slot.id)}
                    disabled={loading}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    Book This Slot
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingPage; 