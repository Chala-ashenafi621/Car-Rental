import { Bell, CalendarCheck, CarFront, CreditCard, History, LayoutDashboard, User } from 'lucide-react';
import DashboardSidebarLayout from './DashboardSidebarLayout';

const LINKS = [
  { to: '/customer', label: 'Overview & Alerts', icon: LayoutDashboard, end: true },
  { to: '/vehicles', label: 'Browse Vehicles', icon: CarFront },
  { to: '/customer/reservations', label: 'My Reservations', icon: CalendarCheck },
  { to: '/customer/rentals', label: 'Booking History', icon: History },
  { to: '/customer/payments', label: 'Payment History', icon: CreditCard },
  { to: '/customer/notifications', label: 'Notifications', icon: Bell },
  { to: '/customer/profile', label: 'Account Settings', icon: User },
];

export default function CustomerLayout() {
  return (
    <DashboardSidebarLayout
      portalLabel="Customer Portal"
      badgeColor="text-[#00C853]"
      links={LINKS}
    />
  );
}
