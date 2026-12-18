import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('skyroute_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (!currentPath.includes('/login') && !currentPath.includes('/register')) {
        localStorage.removeItem('skyroute_token');
        localStorage.removeItem('skyroute_user');
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  changePassword: (payload) => api.put('/auth/change-password', payload)
};

export const flightApi = {
  getAirports: () => api.get('/flights/airports'),
  getAirlines: () => api.get('/flights/airlines'),
  getOffers: () => api.get('/flights/offers'),
  getFeatured: () => api.get('/flights/featured'),
  search: (params) => api.get('/flights/search', { params }),
  getDetails: (id) => api.get(`/flights/${id}`),
  getSeatMap: (id) => api.get(`/flights/${id}/seats`)
};

export const passengerApi = {
  getProfile: () => api.get('/passenger/profile'),
  updateProfile: (payload) => api.put('/passenger/profile', payload),
  getDashboard: () => api.get('/passenger/dashboard'),
  getCancellations: () => api.get('/passenger/cancellations'),
  getNotifications: () => api.get('/passenger/notifications'),
  markNotificationRead: (id) => api.patch(`/passenger/notifications/${id}/read`),
  markAllNotificationsRead: () => api.patch('/passenger/notifications/read-all')
};

export const bookingApi = {
  previewFare: (payload) => api.post('/bookings/preview-fare', payload),
  create: (payload) => api.post('/bookings', payload),
  getMyBookings: () => api.get('/bookings/my'),
  getDetails: (id) => api.get(`/bookings/${id}`),
  cancel: (id, reason) => api.post(`/bookings/${id}/cancel`, { reason })
};

export const paymentApi = {
  process: (payload) => api.post('/payments/process', payload),
  getMyPayments: () => api.get('/payments/my')
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  getPassengers: (q = '') => api.get('/admin/passengers', { params: { q } }),
  togglePassengerStatus: (userId, is_active) => api.patch(`/admin/passengers/${userId}/status`, { is_active }),

  getAirlines: () => api.get('/admin/airlines'),
  createAirline: (payload) => api.post('/admin/airlines', payload),
  updateAirline: (id, payload) => api.put(`/admin/airlines/${id}`, payload),
  deleteAirline: (id) => api.delete(`/admin/airlines/${id}`),

  getAirports: () => api.get('/admin/airports'),
  createAirport: (payload) => api.post('/admin/airports', payload),
  updateAirport: (id, payload) => api.put(`/admin/airports/${id}`, payload),
  deleteAirport: (id) => api.delete(`/admin/airports/${id}`),

  getAircraft: () => api.get('/admin/aircraft'),
  createAircraft: (payload) => api.post('/admin/aircraft', payload),
  updateAircraft: (id, payload) => api.put(`/admin/aircraft/${id}`, payload),

  getRoutes: () => api.get('/admin/routes'),
  createRoute: (payload) => api.post('/admin/routes', payload),
  updateRoute: (id, payload) => api.put(`/admin/routes/${id}`, payload),
  deleteRoute: (id) => api.delete(`/admin/routes/${id}`),

  getFlights: (params) => api.get('/admin/flights', { params }),
  createFlight: (payload) => api.post('/admin/flights', payload),
  updateFlight: (id, payload) => api.put(`/admin/flights/${id}`, payload),

  updateSeatInventory: (inventoryId, payload) => api.patch(`/admin/seats/${inventoryId}`, payload),

  getBookings: (params) => api.get('/admin/bookings', { params }),
  updateBookingStatus: (id, booking_status) => api.patch(`/admin/bookings/${id}/status`, { booking_status }),

  getPayments: () => api.get('/admin/payments'),
  getCancellations: () => api.get('/admin/cancellations'),
  updateCancellationPolicy: (id, payload) => api.put(`/admin/cancellation-policies/${id}`, payload),

  getOffers: () => api.get('/admin/offers'),
  createOffer: (payload) => api.post('/admin/offers', payload),
  toggleOffer: (id, is_active) => api.patch(`/admin/offers/${id}/toggle`, { is_active }),

  getReports: () => api.get('/admin/reports'),
  getLogs: () => api.get('/admin/logs')
};

export default api;
