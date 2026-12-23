import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Bell, CalendarCheck, CarFront, CheckCircle2, Clock, CreditCard, MapPin } from 'lucide-react';
import { reservationService } from '../../services/reservationService';
import { rentalService } from '../../services/rentalService';
import { paymentService } from '../../services/paymentService';
import { vehicleService } from '../../services/vehicleService';
import { notificationService } from '../../services/notificationService';
import { useAuth } from '../../hooks/useAuth';
import { formatCurrency, formatDate, todayIso } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import VehicleCard from '../../components/VehicleCard';
import AlertBanner from '../../components/AlertBanner';

export default function CustomerOverviewPage() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [payments, setPayments] = useState([]);
  const [availableCars, setAvailableCars] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      reservationService.listMyReservations().catch(() => []),
      rentalService.listMyRentals().catch(() => []),
      paymentService.listMyPayments().catch(() => []),
      vehicleService.listVehicles({ status: 'AVAILABLE' }).catch(() => []),
      notificationService.listMy(6).catch(() => []),
    ])
      .then(([res, rnt, pay, cars, notifs]) => {
        setReservations(res);
        setRentals(rnt);
        setPayments(pay);
        setAvailableCars(cars.slice(0, 3));
        setNotifications(notifs);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading your dashboard…" />;

  const upcomingCount = reservations.filter((r) => ['PENDING', 'APPROVED'].includes(r.status)).length;
  const activeCount = rentals.filter((r) =>
    ['ACTIVE', 'OVERDUE', 'RETURN_REQUESTED', 'UNDER_INSPECTION'].includes(r.status)
  ).length;
  const overdueCount = rentals.filter((r) => r.status === 'OVERDUE').length;
  const completedCount = rentals.filter((r) => ['COMPLETED', 'RETURNED'].includes(r.status)).length;
  const paidTotal = payments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const isSuspended = user?.accountStatus === 'SUSPENDED';
  const isLicenseExpired = Boolean(user?.licenseExpiryDate && user.licenseExpiryDate < todayIso());

  return (
    <div className="space-y-6">
      {isSuspended && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-bold text-rose-200">Account Suspended — New Bookings Blocked</p>
            <p className="text-xs text-rose-200/80 mt-0.5">
              Your account is suspended (typically due to an overdue return). Please submit a vehicle return request with photos in{' '}
              <Link to="/customer/rentals" className="underline font-semibold text-white">My Rentals</Link>{' '}
              so an administrator can inspect the vehicle and reactivate your account.
            </p>
          </div>
        </div>
      )}

      {user?.emailFlaggedInvalid && (
        <AlertBanner
          variant="warning"
          message={`Your email (${user.email}) is flagged for administrator review (${user.emailFlagReason || 'must be a valid email address'}).`}
        />
      )}

      {isLicenseExpired && (
        <AlertBanner
          variant="error"
          message={`Your driving licence expired on ${user.licenseExpiryDate}. Update your licence expiry date in Profile before placing new bookings.`}
        />
      )}

      {overdueCount > 0 && !isSuspended && (
        <AlertBanner
          variant="error"
          message={`You have ${overdueCount} overdue rental(s). Submit a return request immediately to avoid account suspension.`}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00C853]">
            MelaDrive Member
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-1">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              Welcome, {user?.fullName}
            </h1>
            <StatusBadge status={user?.accountStatus || 'ACTIVE'} />
          </div>
          <p className="text-sm text-[#A6A6A6]">
            Manage bookings, submit return verification photos, and view ETB receipts.
          </p>
        </div>
        <Link
          to="/vehicles"
          className="inline-flex items-center gap-2 rounded-xl bg-[#00C853] px-5 py-2.5 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition"
        >
          <CarFront className="w-4 h-4" />
          Book a Vehicle
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Upcoming Bookings', value: upcomingCount, icon: Clock },
          { label: 'Active / Open Rentals', value: activeCount, icon: CalendarCheck },
          { label: 'Completed Trips', value: completedCount, icon: CheckCircle2 },
          { label: 'Total Paid', value: formatCurrency(paidTotal), icon: CreditCard },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl bg-[#1D2025] border border-white/10 p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-[#00C853]/15 border border-[#00C853]/30 text-[#00C853]">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display text-xl font-extrabold text-white">{value}</p>
              <p className="text-xs text-[#A6A6A6]">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-[#1D2025] border border-white/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <h2 className="font-display font-bold text-white">Recent Reservations</h2>
            <Link to="/customer/reservations" className="text-xs font-semibold text-[#00C853] hover:underline">
              View all →
            </Link>
          </div>
          {reservations.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No reservations yet"
                description="Explore MelaDrive vehicles and choose your dates."
                action={<Link to="/vehicles" className="inline-block rounded-xl bg-[#00C853] px-4 py-2 text-xs font-bold text-[#101114]">Explore Cars</Link>}
              />
            </div>
          ) : (
            <div className="divide-y divide-white/10">
              {reservations.slice(0, 5).map((r) => (
                <div key={r.id} className="px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white text-sm">{r.vehicleName}</p>
                    <p className="text-xs text-[#A6A6A6]">
                      {formatDate(r.pickupDate)} → {formatDate(r.returnDate)} ({r.rentalDays} days)
                    </p>
                    {(r.pickupLocation || r.dropOffLocation) && (
                      <p className="mt-0.5 text-[11px] text-[#A6A6A6] flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#00C853]" />
                        {r.pickupLocation || 'Main Terminal'} →{' '}
                        {r.dropOffLocation || r.pickupLocation || 'Main Terminal'}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-[#00C853]">{formatCurrency(r.totalEstimatedCost)}</span>
                    <StatusBadge status={r.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#1D2025] border border-white/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <h2 className="font-display font-bold text-white flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#00C853]" /> Recent Notifications
            </h2>
            <Link to="/customer/notifications" className="text-xs font-semibold text-[#00C853] hover:underline">
              See all →
            </Link>
          </div>
          <div className="p-5 space-y-3">
            {notifications.length === 0 ? (
              <p className="text-sm text-[#A6A6A6] text-center py-6">No notifications yet.</p>
            ) : (
              notifications.slice(0, 5).map((n) => (
                <div key={n.id} className="rounded-xl bg-[#101114] border border-white/10 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-white truncate">{n.title}</p>
                    <StatusBadge status={n.status} />
                  </div>
                  <p className="mt-1 text-xs text-[#A6A6A6] line-clamp-2">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {availableCars.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white">Ready to Drive</h2>
            <Link to="/vehicles" className="text-xs font-semibold text-[#00C853] hover:underline">Explore full fleet →</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {availableCars.map((car) => <VehicleCard key={car.id} vehicle={car} />)}
          </div>
        </div>
      )}
    </div>
  );
}
