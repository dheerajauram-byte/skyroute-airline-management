import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import PassengerLayout from './layouts/PassengerLayout';
import AdminLayout from './layouts/AdminLayout';

import HomePage from './pages/public/HomePage';
import FlightSearchPage from './pages/public/FlightSearchPage';
import FlightDetailsPage from './pages/public/FlightDetailsPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';

import PassengerDashboard from './pages/passenger/PassengerDashboard';
import BookFlightFlowPage from './pages/passenger/BookFlightFlowPage';
import PaymentCheckoutPage from './pages/passenger/PaymentCheckoutPage';
import MyBookingsPage from './pages/passenger/MyBookingsPage';
import BookingDetailsPage from './pages/passenger/BookingDetailsPage';
import MyTicketsPage from './pages/passenger/MyTicketsPage';
import PaymentHistoryPage from './pages/passenger/PaymentHistoryPage';
import CancellationHistoryPage from './pages/passenger/CancellationHistoryPage';
import NotificationsPage from './pages/passenger/NotificationsPage';
import ProfilePage from './pages/passenger/ProfilePage';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageFlightsPage from './pages/admin/ManageFlightsPage';
import ManageBookingsPage from './pages/admin/ManageBookingsPage';
import ManageSeatsPage from './pages/admin/ManageSeatsPage';
import ManagePassengersPage from './pages/admin/ManagePassengersPage';
import ManageAirlinesPage from './pages/admin/ManageAirlinesPage';
import ManageAirportsPage from './pages/admin/ManageAirportsPage';
import ManageAircraftPage from './pages/admin/ManageAircraftPage';
import ManageRoutesPage from './pages/admin/ManageRoutesPage';
import ManagePaymentsPage from './pages/admin/ManagePaymentsPage';
import ManageCancellationsPage from './pages/admin/ManageCancellationsPage';
import ManageOffersPage from './pages/admin/ManageOffersPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import ActivityLogsPage from './pages/admin/ActivityLogsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<FlightSearchPage />} />
            <Route path="/flights/:id" element={<FlightDetailsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>

          {/* Passenger Portal Routes */}
          <Route
            path="/passenger"
            element={
              <ProtectedRoute allowedRoles={['passenger', 'admin']}>
                <PassengerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<PassengerDashboard />} />
            <Route path="book/:flightId" element={<BookFlightFlowPage />} />
            <Route path="payment/:bookingId" element={<PaymentCheckoutPage />} />
            <Route path="bookings" element={<MyBookingsPage />} />
            <Route path="bookings/:id" element={<BookingDetailsPage />} />
            <Route path="tickets" element={<MyTicketsPage />} />
            <Route path="payments" element={<PaymentHistoryPage />} />
            <Route path="cancellations" element={<CancellationHistoryPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Admin Console Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="flights" element={<ManageFlightsPage />} />
            <Route path="bookings" element={<ManageBookingsPage />} />
            <Route path="seats" element={<ManageSeatsPage />} />
            <Route path="passengers" element={<ManagePassengersPage />} />
            <Route path="airlines" element={<ManageAirlinesPage />} />
            <Route path="airports" element={<ManageAirportsPage />} />
            <Route path="aircraft" element={<ManageAircraftPage />} />
            <Route path="routes" element={<ManageRoutesPage />} />
            <Route path="payments" element={<ManagePaymentsPage />} />
            <Route path="cancellations" element={<ManageCancellationsPage />} />
            <Route path="offers" element={<ManageOffersPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="logs" element={<ActivityLogsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
