import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, MapPin, XCircle } from 'lucide-react';
import { reservationService } from '../../services/reservationService';
import { paymentService } from '../../services/paymentService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import AlertBanner from '../../components/AlertBanner';
import Modal from '../../components/Modal';
import { inputClass } from '../../components/FormField';
import { ETHIOPIAN_LOCATIONS } from '../../utils/formatters';

export default function CustomerReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  const [destinationFilter, setDestinationFilter] = useState('');

  const [payModal, setPayModal] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('CARD');
  const [submittingPay, setSubmittingPay] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [res, pay] = await Promise.all([
        reservationService.listMyReservations(),
        paymentService.listMyPayments().catch(() => []),
      ]);
      setReservations(res);
      setPayments(pay);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load reservations'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation? The vehicle will become available to other guests.')) {
      return;
    }
    setCancellingId(id);
    setError('');
    setSuccess('');
    try {
      await reservationService.cancelReservation(id);
      setSuccess(`Reservation #${id} cancelled.`);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to cancel reservation'));
    } finally {
      setCancellingId(null);
    }
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    if (!payModal) return;
    setSubmittingPay(true);
    setError('');
    setSuccess('');
    try {
      const created = await paymentService.createPayment({
        reservationId: payModal.id,
        paymentMethod,
        amount: payModal.totalEstimatedCost,
      });
      setSuccess(
        `Payment ${created.transactionReference} recorded (${created.status}) for Reservation #${payModal.id}.`
      );
      setPayModal(null);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to submit payment'));
    } finally {
      setSubmittingPay(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading your reservations…" />;

  const paymentByResId = new Map();
  payments.forEach((p) => {
    if (p.status === 'PAID' || !paymentByResId.has(p.reservationId)) {
      paymentByResId.set(p.reservationId, p);
    }
  });
  const filteredReservations = reservations.filter((reservation) =>
    !destinationFilter ||
    reservation.pickupLocation === destinationFilter ||
    reservation.dropOffLocation === destinationFilter
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">My Reservations</h1>
          <p className="text-sm text-zinc-400">
            Track confirmation status, submit payments, or cancel eligible bookings
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <select
            aria-label="Filter my reservations by destination"
            value={destinationFilter}
            onChange={(e) => setDestinationFilter(e.target.value)}
            className={`${inputClass(false)} sm:w-56`}
          >
            <option value="">All destinations</option>
            {ETHIOPIAN_LOCATIONS.map((location) => (
              <option key={location} value={location}>{location}</option>
            ))}
          </select>
          <Link
            to="/vehicles"
            className="rounded-xl bg-[#00C853] px-4 py-2 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition"
          >
            + New Booking
          </Link>
        </div>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} />

      {reservations.length === 0 ? (
        <EmptyState
          title="No reservations found"
          description="You haven't requested any vehicles yet."
          action={
            <Link
              to="/vehicles"
              className="inline-block rounded-xl bg-[#00C853] px-4 py-2 text-sm font-bold text-[#101114]"
            >
              Browse Fleet
            </Link>
          }
        />
      ) : filteredReservations.length === 0 ? (
        <EmptyState
          title="No reservations for this destination"
          description="Choose another destination to see your bookings."
        />
      ) : (
        <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#101114] text-[11px] font-bold uppercase tracking-wider text-zinc-400 border-b border-white/10">
              <tr>
                <th className="px-5 py-3.5">#</th>
                <th className="px-5 py-3.5">Vehicle</th>
                <th className="px-5 py-3.5">Locations &amp; Schedule</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Payment</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredReservations.map((r) => {
                const canCancel = r.status === 'PENDING' || r.status === 'APPROVED';
                const linkedPay = paymentByResId.get(r.id);
                const canPay =
                  ['PENDING', 'APPROVED', 'ACTIVE'].includes(r.status) &&
                  (!linkedPay || linkedPay.status === 'FAILED');

                return (
                  <tr key={r.id} className="hover:bg-white/[0.02] transition">
                    <td className="px-5 py-4 font-mono text-xs text-zinc-400">#{r.id}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">{r.vehicleName}</p>
                      <p className="text-xs text-zinc-500 font-mono">{r.licensePlate}</p>
                      {r.rejectionReason && (
                        <p className="mt-1 text-xs text-rose-400">Reason: {r.rejectionReason}</p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-zinc-300">
                      <p className="font-medium text-white">
                        {formatDate(r.pickupDate)} → {formatDate(r.returnDate)}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {r.rentalDays} {r.rentalDays === 1 ? 'day' : 'days'} · Pickup{' '}
                        {r.pickupTime || '10:00'}
                      </p>
                      {r.pickupLocation && (
                        <p className="text-[11px] text-zinc-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-[#00C853] shrink-0" />
                          {r.pickupLocation}
                          {r.dropOffLocation && r.dropOffLocation !== r.pickupLocation
                            ? ` → ${r.dropOffLocation}`
                            : ''}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 font-bold text-[#00C853]">
                      {formatCurrency(r.totalEstimatedCost)}
                    </td>
                    <td className="px-5 py-4">
                      {linkedPay ? (
                        <div>
                          <StatusBadge status={linkedPay.status} />
                          <p className="mt-1 text-[11px] font-mono text-zinc-500">
                            {linkedPay.transactionReference}
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-zinc-500">Unpaid</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                      {canPay && (
                        <button
                          type="button"
                          onClick={() => {
                            setPaymentMethod('CARD');
                            setPayModal(r);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#00C853]/15 border border-[#00C853]/40 px-3 py-1.5 text-xs font-bold text-[#00E676] hover:bg-[#00C853]/25 transition"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          Pay
                        </button>
                      )}
                      {canCancel ? (
                        <button
                          type="button"
                          disabled={cancellingId === r.id}
                          onClick={() => handleCancel(r.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          {cancellingId === r.id ? 'Cancelling…' : 'Cancel'}
                        </button>
                      ) : (
                        !canPay && <span className="text-xs text-zinc-600">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={Boolean(payModal)} title={`Payment for Reservation #${payModal?.id}`} onClose={() => setPayModal(null)}>
        {payModal && (
          <form onSubmit={handlePaySubmit} className="space-y-4">
            <div className="rounded-xl bg-[#101114] border border-white/10 p-4 text-sm space-y-1">
              <p className="font-bold text-white">{payModal.vehicleName}</p>
              <p className="text-xs text-zinc-400">
                {formatDate(payModal.pickupDate)} → {formatDate(payModal.returnDate)} (
                {payModal.rentalDays} days)
              </p>
              <p className="pt-2 text-lg font-extrabold text-[#00C853]">
                Amount Due: {formatCurrency(payModal.totalEstimatedCost)}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className={inputClass(false)}
              >
                <option value="CARD">Card POS at Desk (Pending Staff Verification)</option>
                <option value="BANK_TRANSFER">Bank Wire / Transfer</option>
                <option value="CASH">Cash at Handover</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayModal(null)}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingPay}
                className="rounded-xl bg-[#00C853] px-5 py-2 text-sm font-bold text-[#101114] hover:bg-[#00E676] disabled:opacity-50"
              >
                {submittingPay ? 'Processing…' : 'Confirm Payment'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
