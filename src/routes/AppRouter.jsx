import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import CustomerLayout from '../layouts/CustomerLayout';
import StaffLayout from '../layouts/StaffLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from './ProtectedRoute';

import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';
import HomePage from '../pages/public/HomePage';
import ServicesPage from '../pages/public/ServicesPage';
import AboutPage from '../pages/public/AboutPage';
import ContactPage from '../pages/public/ContactPage';
import ComparePage from '../pages/public/ComparePage';
import VehiclesPage from '../pages/public/VehiclesPage';
import VehicleDetailPage from '../pages/public/VehicleDetailPage';

import CustomerOverviewPage from '../pages/customer/CustomerOverviewPage';
import CustomerReservationsPage from '../pages/customer/CustomerReservationsPage';
import CustomerRentalsPage from '../pages/customer/CustomerRentalsPage';
import CustomerPaymentsPage from '../pages/customer/CustomerPaymentsPage';
import CustomerNotificationsPage from '../pages/customer/CustomerNotificationsPage';
import CustomerProfilePage from '../pages/customer/CustomerProfilePage';

import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminVehiclesPage from '../pages/admin/AdminVehiclesPage';
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage';
import AdminReservationsPage from '../pages/admin/AdminReservationsPage';
import AdminRentalsPage from '../pages/admin/AdminRentalsPage';
import AdminReturnsPage from '../pages/admin/AdminReturnsPage';
import AdminPaymentsPage from '../pages/admin/AdminPaymentsPage';
import AdminCustomersPage from '../pages/admin/AdminCustomersPage';
import AdminStaffPage from '../pages/admin/AdminStaffPage';
import AdminReportsPage from '../pages/admin/AdminReportsPage';
import AdminNotificationsPage from '../pages/admin/AdminNotificationsPage';
import AdminSettingsPage from '../pages/admin/AdminSettingsPage';

import StaffOverviewPage from '../pages/staff/StaffOverviewPage';
import StaffRentalsPage from '../pages/staff/StaffRentalsPage';
import StaffMaintenancePage from '../pages/staff/StaffMaintenancePage';
import StaffCustomersPage from '../pages/staff/StaffCustomersPage';
import StaffPaymentsPage from '../pages/staff/StaffPaymentsPage';

export default function AppRouter() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/vehicles" element={<VehiclesPage />} />
        <Route path="/vehicles/:id" element={<VehicleDetailPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Customer portal */}
      <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
        <Route path="/customer" element={<CustomerLayout />}>
          <Route index element={<CustomerOverviewPage />} />
          <Route path="reservations" element={<CustomerReservationsPage />} />
          <Route path="rentals" element={<CustomerRentalsPage />} />
          <Route path="payments" element={<CustomerPaymentsPage />} />
          <Route path="notifications" element={<CustomerNotificationsPage />} />
          <Route path="profile" element={<CustomerProfilePage />} />
        </Route>
      </Route>

      {/* Rental Staff portal */}
      <Route element={<ProtectedRoute allowedRoles={['STAFF', 'ADMIN']} />}>
        <Route path="/staff" element={<StaffLayout />}>
          <Route index element={<StaffOverviewPage />} />
          <Route
            path="queue"
            element={<AdminReservationsPage defaultStatus="PENDING" title="Pending Approvals Queue" />}
          />
          <Route
            path="reservations"
            element={<AdminReservationsPage defaultStatus="ALL" title="All Bookings" />}
          />
          <Route path="rentals" element={<StaffRentalsPage />} />
          <Route path="returns" element={<AdminReturnsPage />} />
          <Route path="maintenance" element={<StaffMaintenancePage />} />
          <Route path="customers" element={<StaffCustomersPage />} />
          <Route path="payments" element={<StaffPaymentsPage />} />
        </Route>
      </Route>

      {/* Admin console */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="vehicles" element={<AdminVehiclesPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="reservations" element={<AdminReservationsPage />} />
          <Route path="rentals" element={<AdminRentalsPage />} />
          <Route path="returns" element={<AdminReturnsPage />} />
          <Route path="maintenance" element={<StaffMaintenancePage />} />
          <Route path="payments" element={<AdminPaymentsPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          <Route path="staff" element={<AdminStaffPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="notifications" element={<AdminNotificationsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
