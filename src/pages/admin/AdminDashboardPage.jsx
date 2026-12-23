import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Award,
  Bell,
  CalendarClock,
  Camera,
  CarFront,
  CheckCircle2,
  CreditCard,
  DollarSign,
  KeyRound,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { adminService } from '../../services/adminService';
import { useAuth } from '../../hooks/useAuth';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import AnimatedCounter from '../../components/AnimatedCounter';

function UtilizationDonut({ available, rented, maintenance, retired, total }) {
  const safeTotal = Math.max(total || 1, 1);
  const utilPct = Math.round(((rented + maintenance) / safeTotal) * 100);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const segments = [
    { label: 'Available', count: available, color: '#00C853' },
    { label: 'Rented', count: rented, color: '#38bdf8' },
    { label: 'Maintenance', count: maintenance, color: '#f59e0b' },
    { label: 'Inactive', count: retired, color: '#6b7280' },
  ];
  let cumulative = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative h-36 w-36 shrink-0">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
          <circle cx="70" cy="70" r={radius} fill="none" stroke="#101114" strokeWidth="14" />
          {segments.map((seg) => {
            const len = (seg.count / safeTotal) * circumference;
            const dashOffset = -cumulative;
            cumulative += len;
            if (seg.count <= 0) return null;
            return (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="14"
                strokeDasharray={`${len} ${circumference}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-2xl font-extrabold text-white">{utilPct}%</span>
          <span className="text-[10px] uppercase tracking-wider text-[#A6A6A6]">Utilized</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2.5">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-zinc-200">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
              {seg.label}
            </span>
            <span className="font-bold text-white">{seg.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function RevenueAreaChart({ monthlyStats = [] }) {
  if (!monthlyStats.length) {
    return <p className="text-xs text-[#A6A6A6] py-10 text-center">No monthly revenue data yet.</p>;
  }
  const width = 520;
  const height = 180;
  const padX = 24;
  const padY = 20;
  const maxRev = Math.max(...monthlyStats.map((m) => Number(m.revenue || 0)), 1);

  const points = monthlyStats.map((m, idx) => {
    const x =
      monthlyStats.length === 1
        ? width / 2
        : padX + (idx / (monthlyStats.length - 1)) * (width - padX * 2);
    const y = height - padY - (Number(m.revenue || 0) / maxRev) * (height - padY * 2);
    return { x, y, month: m.month, revenue: Number(m.revenue || 0), bookings: m.bookingsCount || 0 };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`;

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible">
        <defs>
          <linearGradient id="hdRevenueGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00C853" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#00C853" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#hdRevenueGrad)" />
        <path d={linePath} fill="none" stroke="#00C853" strokeWidth="3" strokeLinecap="round" />
        {points.map((p) => (
          <circle key={p.month} cx={p.x} cy={p.y} r="4.5" fill="#101114" stroke="#00E676" strokeWidth="2.5" />
        ))}
      </svg>
      <div className="mt-2 flex items-center justify-between text-[11px] text-[#A6A6A6] px-1">
        {points.map((p) => (
          <div key={p.month} className="text-center">
            <p className="font-mono">{p.month}</p>
            <p className="font-semibold text-[#00C853]">{formatCurrency(p.revenue)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [checkNotice, setCheckNotice] = useState('');
  const [error, setError] = useState('');

  const loadStats = () => {
    setLoading(true);
    adminService
      .getDashboardStats()
      .then(setStats)
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load dashboard statistics')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleRunCheck = async () => {
    setChecking(true);
    setCheckNotice('');
    setError('');
    try {
      const s = await adminService.runComplianceCheck();
      setCheckNotice(
        `Compliance scan finished (${s.checkDate}): scanned ${s.scannedRentals}, reminders ${s.remindersSent}, due today ${s.dueTodaySent}, newly overdue ${s.newlyOverdue}, newly suspended ${s.newlySuspended}.`
      );
      loadStats();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to run overdue monitoring check'));
    } finally {
      setChecking(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading MelaDrive analytics…" />;
  if (error && !stats) return <AlertBanner variant="error" message={error} />;
  if (!stats) return null;

  const cards = [
    { label: 'Total Customers', value: stats.totalCustomers, icon: Users },
    { label: 'Active Customers', value: stats.activeCustomers, icon: UserCheck },
    { label: 'Suspended Customers', value: stats.suspendedCustomers, icon: ShieldAlert },
    { label: 'Invalid Emails', value: stats.invalidEmailCustomers, icon: AlertTriangle },
    { label: 'Expired Licences', value: stats.expiredLicenseCustomers, icon: AlertTriangle },
    { label: 'Total Vehicles', value: stats.totalVehicles, icon: CarFront },
    { label: 'Available Vehicles', value: stats.availableVehicles, icon: ShieldCheck },
    { label: 'Currently Rented', value: stats.rentedVehicles ?? stats.activeRentals, icon: KeyRound },
    { label: 'Under Maintenance', value: stats.maintenanceVehicles, icon: Wrench },
    { label: 'Pending Bookings', value: stats.pendingReservations, icon: Activity },
    { label: 'Confirmed Bookings', value: stats.approvedReservations, icon: CalendarClock },
    { label: 'Overdue Rentals', value: stats.overdueRentals, icon: ShieldAlert },
    { label: 'Pending Returns', value: stats.pendingReturnRequests, icon: Camera },
    { label: 'Completed Rentals', value: stats.completedRentals, icon: CheckCircle2 },
    {
      label: 'Total Revenue (ETB)',
      rawCurrency: Math.max(Number(stats.paidPaymentsTotal || 0), Number(stats.totalCompletedRevenue || 0)),
      icon: DollarSign,
    },
  ];

  const maxStatusCount = Math.max(...(stats.statusDistribution || []).map((s) => s.count), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
            MelaDrive Executive Analytics
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white">
            Dashboard · {user?.fullName}
          </h1>
          <p className="text-sm text-[#A6A6A6]">
            Live business metrics, fleet utilization, revenue trends, and customer growth (ETB).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRunCheck}
            disabled={checking}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#00C853]/40 bg-[#00C853]/10 px-4 py-2 text-xs font-bold text-[#00E676] hover:bg-[#00C853]/20 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
            {checking ? 'Scanning…' : 'Run Overdue Check Now'}
          </button>
          <Link to="/admin/returns" className="rounded-xl border border-white/15 bg-[#1D2025] px-4 py-2 text-xs font-semibold text-white hover:border-[#00C853]/50">
            Verify Returns
          </Link>
          <Link to="/admin/reports" className="rounded-xl border border-white/15 bg-[#1D2025] px-4 py-2 text-xs font-semibold text-white hover:border-[#00C853]/50">
            Reports &amp; CSV
          </Link>
          <Link to="/admin/settings" className="rounded-xl bg-[#00C853] px-4 py-2 text-xs font-bold text-[#101114] hover:bg-[#00E676]">
            Settings
          </Link>
        </div>
      </div>

      {error && <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />}
      {checkNotice && <AlertBanner variant="success" message={checkNotice} onDismiss={() => setCheckNotice('')} />}

      {/* Smart Compliance & Operational Alerts */}
      {stats.alerts?.length > 0 && (
        <div className="rounded-2xl bg-[#1D2025] border border-amber-500/30 p-5 space-y-3">
          <h2 className="font-display font-bold text-white flex items-center gap-2 text-sm">
            <Bell className="w-4 h-4 text-amber-400" /> Smart Compliance &amp; Operational Alerts ({stats.alerts.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {stats.alerts.map((a) => (
              <Link
                key={a.type}
                to={a.link || '/admin'}
                className={`rounded-xl border p-3.5 transition hover:border-white/30 ${
                  a.severity === 'critical'
                    ? 'bg-rose-500/10 border-rose-500/35'
                    : a.severity === 'warning'
                    ? 'bg-amber-500/10 border-amber-500/35'
                    : 'bg-sky-500/10 border-sky-500/35'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-white">{a.title}</p>
                  <span className="rounded-full bg-black/30 px-2 py-0.5 text-[11px] font-extrabold text-white">{a.count}</span>
                </div>
                <p className="mt-1 text-[11px] text-zinc-200/85 leading-relaxed">{a.message}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map(({ label, value, rawCurrency, icon: Icon }, idx) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.03 }}
            className="rounded-2xl bg-[#1D2025] border border-white/10 p-4 flex flex-col justify-between gap-3 hover:border-[#00C853]/40 transition"
          >
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium text-[#A6A6A6]">{label}</p>
              <Icon className="w-4 h-4 text-[#00C853] shrink-0" />
            </div>
            <p className="font-display text-xl font-extrabold text-white truncate">
              {rawCurrency !== undefined ? (
                <AnimatedCounter value={rawCurrency} prefix="ETB " />
              ) : (
                <AnimatedCounter value={value || 0} />
              )}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Revenue Trends + Vehicle Utilization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-[#1D2025] border border-white/10 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#00C853]" /> Monthly Revenue Trends
              </h2>
              <p className="text-xs text-[#A6A6A6]">Estimated and completed rental value in ETB</p>
            </div>
            <span className="rounded-full bg-[#00C853]/15 border border-[#00C853]/35 px-3 py-1 text-xs font-bold text-[#00E676]">
              {formatCurrency(stats.paidPaymentsTotal || stats.totalCompletedRevenue)}
            </span>
          </div>
          <RevenueAreaChart monthlyStats={stats.monthlyStats} />
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#1D2025] border border-white/10 p-6 flex flex-col justify-between">
          <div className="mb-4">
            <h2 className="font-display font-bold text-white">Vehicle Utilization</h2>
            <p className="text-xs text-[#A6A6A6]">Current operational status across the fleet</p>
          </div>
          <UtilizationDonut
            available={stats.availableVehicles || 0}
            rented={stats.activeRentals || 0}
            maintenance={stats.maintenanceVehicles || 0}
            retired={stats.retiredVehicles || 0}
            total={stats.totalVehicles || 0}
          />
          <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-[#101114] border border-white/5 p-3">
              <p className="text-[#A6A6A6]">Verified Paid</p>
              <p className="font-bold text-[#00C853] mt-0.5">{formatCurrency(stats.paidPaymentsTotal)}</p>
            </div>
            <div className="rounded-xl bg-[#101114] border border-white/5 p-3">
              <p className="text-[#A6A6A6]">Pending Verification</p>
              <p className="font-bold text-amber-300 mt-0.5">{formatCurrency(stats.pendingPaymentsTotal)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Most Rented Vehicles + Booking Status Distribution + Category Profitability */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-2xl bg-[#1D2025] border border-white/10 p-6">
          <h2 className="font-display font-bold text-white flex items-center gap-2 mb-4">
            <Award className="w-4 h-4 text-[#00C853]" /> Most Rented Vehicles
          </h2>
          <div className="space-y-3">
            {(stats.mostRentedVehicles || []).map((v) => (
              <div key={v.vehicleId} className="rounded-xl bg-[#101114] border border-white/5 px-4 py-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{v.vehicleName}</p>
                  <p className="text-[11px] text-[#A6A6A6]">{v.categoryName}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-bold text-[#00C853]">{v.bookingsCount} booking(s)</p>
                  <p className="text-[11px] text-[#A6A6A6]">{formatCurrency(v.revenue)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-[#1D2025] border border-white/10 p-6">
          <h2 className="font-display font-bold text-white mb-4">Booking Status Distribution</h2>
          <div className="space-y-3">
            {(stats.statusDistribution || []).map((st) => (
              <div key={st.status} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <StatusBadge status={st.status} />
                  <span className="font-bold text-white">{st.count}</span>
                </div>
                <div className="h-2 rounded-full bg-[#101114] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#00C853]"
                    style={{ width: `${Math.max((st.count / maxStatusCount) * 100, 10)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 rounded-2xl bg-[#1D2025] border border-white/10 p-6">
          <h2 className="font-display font-bold text-white mb-4">Customer Growth</h2>
          <div className="space-y-2.5">
            {(stats.customerGrowth || []).map((cg) => (
              <div key={cg.month} className="rounded-xl bg-[#101114] border border-white/5 px-3.5 py-2.5 flex items-center justify-between text-xs">
                <span className="font-mono text-[#A6A6A6]">{cg.month}</span>
                <span className="font-bold text-[#00C853]">+{cg.count} customer(s)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Bookings + Staff Activity + Recent Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-[#1D2025] border border-white/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <h2 className="font-display font-bold text-white">Recent Reservations</h2>
            <Link to="/admin/reservations" className="text-xs font-semibold text-[#00C853] hover:underline">View all →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#101114] text-[11px] uppercase text-[#A6A6A6] border-b border-white/10">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Dates</th>
                  <th className="px-5 py-3">Estimate</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {(stats.recentReservations || []).map((r) => (
                  <tr key={r.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-white">{r.customerName}</p>
                      <p className="text-xs text-[#A6A6A6]">{r.customerEmail}</p>
                    </td>
                    <td className="px-5 py-3.5 text-zinc-200">{r.vehicleName}</td>
                    <td className="px-5 py-3.5 text-xs text-[#A6A6A6]">
                      {formatDate(r.pickupDate)} → {formatDate(r.returnDate)}
                      <p className="mt-1 text-[11px] text-zinc-500">
                        {r.pickupLocation || 'Main Terminal'} →{' '}
                        {r.dropOffLocation || r.pickupLocation || 'Main Terminal'}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#00C853]">{formatCurrency(r.totalEstimatedCost)}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-[#1D2025] border border-white/10 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display font-bold text-white">Staff Activity</h2>
              <Link to="/admin/staff" className="text-xs font-semibold text-[#00C853] hover:underline">Manage →</Link>
            </div>
            <div className="space-y-2.5">
              {(stats.staffActivity || []).map((s) => (
                <div key={s.staffId} className="rounded-xl bg-[#101114] border border-white/5 px-4 py-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">{s.fullName}</p>
                    <p className="text-xs text-[#A6A6A6]">{s.branchLocation}</p>
                  </div>
                  <div className="flex gap-3 text-xs text-right">
                    <div><p className="font-bold text-[#00C853]">{s.reviewedBookings}</p><p className="text-[#A6A6A6]">Reviewed</p></div>
                    <div><p className="font-bold text-white">{s.recordedPickups}</p><p className="text-[#A6A6A6]">Pickups</p></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#1D2025] border border-white/10 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display font-bold text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#00C853]" /> Recent Payments
              </h2>
              <Link to="/admin/payments" className="text-xs font-semibold text-[#00C853] hover:underline">Ledger →</Link>
            </div>
            <div className="space-y-2">
              {(stats.recentPayments || []).slice(0, 4).map((p) => (
                <div key={p.id} className="rounded-xl bg-[#101114] border border-white/5 px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{p.customerName}</p>
                    <p className="text-[11px] font-mono text-[#A6A6A6] truncate">{p.transactionReference}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-[#00C853]">{formatCurrency(p.amount)}</p>
                    <StatusBadge status={p.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
