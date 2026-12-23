import {
  BarChart3,
  Bell,
  CalendarCheck,
  Camera,
  CarFront,
  CreditCard,
  KeyRound,
  LayoutDashboard,
  Settings,
  Tags,
  UserCog,
  Users,
  Wrench,
} from 'lucide-react';
import DashboardSidebarLayout from './DashboardSidebarLayout';

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/vehicles', label: 'Vehicles', icon: CarFront },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/reservations', label: 'Bookings', icon: CalendarCheck },
  { to: '/admin/rentals', label: 'Rentals', icon: KeyRound },
  { to: '/admin/returns', label: 'Return Verification', icon: Camera },
  { to: '/admin/maintenance', label: 'Maintenance', icon: Wrench },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/staff', label: 'Staff', icon: UserCog },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/settings', label: 'System Settings', icon: Settings },
];

export default function AdminLayout() {
  return (
    <DashboardSidebarLayout
      portalLabel="Admin Control Center"
      badgeColor="text-[#00C853]"
      links={LINKS}
    />
  );
}
