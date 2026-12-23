import {
  CalendarCheck,
  Camera,
  ClipboardList,
  CreditCard,
  KeyRound,
  LayoutDashboard,
  Users,
  Wrench,
} from 'lucide-react';
import DashboardSidebarLayout from './DashboardSidebarLayout';

const LINKS = [
  { to: '/staff', label: 'Staff Dashboard', icon: LayoutDashboard, end: true },
  { to: '/staff/queue', label: 'Pending Approvals', icon: ClipboardList },
  { to: '/staff/reservations', label: 'All Bookings', icon: CalendarCheck },
  { to: '/staff/rentals', label: 'Pickup & Returns', icon: KeyRound },
  { to: '/staff/returns', label: 'Return Verification', icon: Camera },
  { to: '/staff/maintenance', label: 'Vehicle Inspection', icon: Wrench },
  { to: '/staff/customers', label: 'Customers', icon: Users },
  { to: '/staff/payments', label: 'Transactions', icon: CreditCard },
];

export default function StaffLayout() {
  return (
    <DashboardSidebarLayout
      portalLabel="Rental Staff Desk"
      badgeColor="text-[#00C853]"
      links={LINKS}
    />
  );
}
