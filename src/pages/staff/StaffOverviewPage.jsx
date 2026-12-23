import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  CreditCard,
  KeyRound,
  Wrench,
} from 'lucide-react';
import { reservationService } from '../../services/reservationService';
import { rentalService } from '../../services/rentalService';
import { paymentService } from '../../services/paymentService';
import { useAuth } from '../../hooks/useAuth';
import { formatCurrency, formatDate, todayIso } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';

export default function StaffOverviewPage() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      reservationService.listAllReservations().catch(() => []),
      rentalService.listAllRentals().catch(() => []),
      paymentService.listAllPayments().catch(() => []),
    ])
      .then(([res, rnt, pay]) => {
        setReservations(res);
        setRentals(rnt);
        setPayments(pay);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading rental staff desk…" />;

  const today = todayIso();
  const pendingCount = reservations.filter((r) => r.status === 'PENDING').length;
  const todaysCount = reservations.filter((r) => r.pickupDate === today || r.returnDate === today).length;
  const upcomingPickups = reservations.filter((r) => r.status === 'APPROVED').length;
  const expectedReturns = rentals.filter((r) => r.status === 'ACTIVE' && r.scheduledReturnDate === today).length;
  const activeCount = rentals.filter((r) => r.status === 'ACTIVE').length;
  const overdueCount = rentals.filter(
    (r) => r.status === 'OVERDUE' || (r.status === 'ACTIVE' && r.scheduledReturnDate && r.scheduledReturnDate < today)
  ).length;
  const pendingPayments = payments.filter((p) => p.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00C853]">
            MelaDrive Operations Desk
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white">
            Welcome, {user?.fullName}
          </h1>
          <p className="text-sm text-[#A6A6A6]">
            {user?.branchLocation ? `${user.branchLocation} · ` : ''}
            Today&apos;s reservations, pickups, expected returns, and vehicle inspections.
          </p>
        </div>

        <Link
          to="/staff/queue"
          className="rounded-xl bg-[#00C853] px-4 py-2.5 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition"
        >
          Review Pending Approvals ({pendingCount})
        </Link>
      </div>

      {/* Operational KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Today's Bookings", value: todaysCount, icon: CalendarClock, to: '/staff/reservations' },
          { label: 'Pending Approvals', value: pendingCount, icon: ClipboardList, to: '/staff/queue' },
          { label: 'Upcoming Pickups', value: upcomingPickups, icon: CalendarCheck, to: '/staff/rentals' },
          { label: 'Expected Returns', value: expectedReturns, icon: KeyRound, to: '/staff/rentals' },
          { label: 'Active Rentals', value: activeCount, icon: KeyRound, to: '/staff/rentals' },
          { label: 'Overdue Rentals', value: overdueCount, icon: AlertTriangle, to: '/staff/rentals' },
        ].map(({ label, value, icon: Icon, to }) => (
          <Link
            key={label}
            to={to}
            className="rounded-2xl bg-[#1D2025] border border-white/10 p-4 flex flex-col justify-between gap-2 hover:border-[#00C853]/50 transition"
          >
            <Icon className={`w-4 h-4 ${label === 'Overdue Rentals' && value > 0 ? 'text-rose-400' : 'text-[#00C853]'}`} />
            <div>
              <p className="font-display text-2xl font-extrabold text-white">{value}</p>
              <p className="text-[11px] text-[#A6A6A6]">{label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl bg-[#1D2025] border border-white/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <h2 className="font-display font-bold text-white">Recent Reservation Queue</h2>
            <Link to="/staff/reservations" className="text-xs font-semibold text-[#00C853] hover:underline">View all →</Link>
          </div>
          <div className="divide-y divide-white/10">
            {reservations.slice(0, 6).map((r) => (
              <div key={r.id} className="px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {r.vehicleName} · <span className="text-[#A6A6A6]">{r.customerName}</span>
                  </p>
                  <p className="text-xs text-[#A6A6A6]">
                    {formatDate(r.pickupDate)} → {formatDate(r.returnDate)} ·{' '}
                    {r.pickupLocation || 'Bole Airport'} →{' '}
                    {r.dropOffLocation || r.pickupLocation || 'Bole Airport'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-[#00C853]">{formatCurrency(r.totalEstimatedCost)}</span>
                  <StatusBadge status={r.status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-[#1D2025] border border-white/10 p-6">
            <CreditCard className="w-6 h-6 text-[#00C853] mb-3" />
            <h2 className="font-display font-bold text-white">Pending Transactions</h2>
            <p className="mt-1 text-xs text-[#A6A6A6]">
              {pendingPayments} bank/cash payment(s) awaiting manual verification.
            </p>
            <Link to="/staff/payments" className="mt-4 inline-block rounded-xl border border-[#00C853]/40 bg-[#00C853]/10 px-4 py-2 text-xs font-bold text-[#00E676]">
              Verify Payments →
            </Link>
          </div>

          <div className="rounded-2xl bg-[#1D2025] border border-white/10 p-6">
            <Wrench className="w-6 h-6 text-[#00C853] mb-3" />
            <h2 className="font-display font-bold text-white">Vehicle Inspection Desk</h2>
            <p className="mt-1 text-xs text-[#A6A6A6]">Log damage, maintenance costs, and next service dates.</p>
            <Link to="/staff/maintenance" className="mt-4 inline-block rounded-xl border border-white/15 bg-[#101114] px-4 py-2 text-xs font-bold text-white">
              Open Inspections →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
