import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (user.token) {
    config.headers.Authorization = `Token ${user.token}`;
  }
  return config;
});

// Auth API calls
export const authAPI = {
  login: (credentials) => api.post('/login/', credentials),
  register: (userData) => api.post('/register/', userData),
  getMe: () => api.get('/me/'),
};

// Business API calls
export const businessAPI = {
  getBusinesses: () => api.get('/users/'),
  toggleBusinessStatus: (data) => api.post('/users/', data),
};

// Vendor API calls
export const vendorAPI = {
  getSlots: (businessName) => api.get(`/${businessName}/slots/`),
  addSlot: (businessName, slotData) => api.post(`/${businessName}/slots/`, slotData),
  getBookings: (businessName) => api.get(`/${businessName}/bookings/`),
  cancelBooking: (bookingId) => api.post(`/cancel-booking/${bookingId}/`),
  getLandingPage: (businessName) => api.get(`/${businessName}/landing/`),
  updateLandingPage: (businessName, data) => api.post(`/${businessName}/landing/`, data),
  bookSlot: (businessName, bookingData) => api.post(`/${businessName}/book/`, bookingData),
  cancelSlot: (slotId, data) => api.post(`/cancel/${slotId}/`, data),
};

// Public API calls
export const publicAPI = {
  getPublicSlots: (businessName) => api.get(`/public/${businessName}/slots/`),
  bookPublicSlot: (businessName, bookingData) => api.post(`/public/${businessName}/book/`, bookingData),
};

export default api; 