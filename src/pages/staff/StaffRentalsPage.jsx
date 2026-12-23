import { useEffect, useState } from 'react';
import { CheckCircle2, KeyRound } from 'lucide-react';
import { reservationService } from '../../services/reservationService';
import { rentalService } from '../../services/rentalService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import FormField, { inputClass } from '../../components/FormField';

export default function StaffRentalsPage() {
  const [approvedBookings, setApprovedBookings] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [pickupTarget, setPickupTarget] = useState(null);
  const [pickupMileage, setPickupMileage] = useState('');
  const [pickupNotes, setPickupNotes] = useState('');
  const [documentRef, setDocumentRef] = useState('');

  const [returnTarget, setReturnTarget] = useState(null);
  const [returnMileage, setReturnMileage] = useState('');
  const [returnNotes, setReturnNotes] = useState('');
  const [damageFee, setDamageFee] = useState('0');
  const [markMaintenance, setMarkMaintenance] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [approved, allRentals] = await Promise.all([
        reservationService.listAllReservations({ status: 'APPROVED' }),
        rentalService.listAllRentals(),
      ]);
      setApprovedBookings(approved);
      setRentals(allRentals);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load rental operations'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openPickup = (res) => {
    setPickupTarget(res);
    setPickupMileage('');
    setDocumentRef(`HD-AGR-${new Date().getFullYear()}-${res.id}`);
    setPickupNotes('Exterior showroom clean, full tank/charge verified, spare kit present');
    setError('');
  };

  const handlePickupSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const created = await rentalService.recordPickup({
        reservationId: pickupTarget.id,
        pickupMileage: Number(pickupMileage),
        pickupConditionNotes: pickupNotes.trim(),
        documentReference: documentRef.trim() || null,
      });
      setSuccess(`Pickup recorded for Reservation #${pickupTarget.id} (Rental #${created.id} is now ACTIVE).`);
      setPickupTarget(null);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to record pickup'));
    } finally {
      setSubmitting(false);
    }
  };

  const openReturn = (rr) => {
    setReturnTarget(rr);
    setReturnMileage(String(rr.pickupMileage));
    setReturnNotes('Returned spotless, zero exterior or cabin damage');
    setDamageFee('0');
    setMarkMaintenance(false);
    setError('');
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    if (Number(returnMileage) < returnTarget.pickupMileage) {
      setError(`Return mileage cannot be lower than pickup mileage (${returnTarget.pickupMileage} km).`);
      return;
    }
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const updated = await rentalService.recordReturn(returnTarget.id, {
        returnMileage: Number(returnMileage),
        returnConditionNotes: returnNotes.trim(),
        damageFee: Number(damageFee || 0),
        markMaintenance,
      });
      setSuccess(
        `Return completed for Rental #${updated.id}. Late fee: ${formatCurrency(updated.lateFee)}, Damage fee: ${formatCurrency(updated.damageFee)}, Final total: ${formatCurrency(updated.finalTotalCost)}.`
      );
      setReturnTarget(null);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to record return'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading pickup & return operations…" />;

  const activeRentals = rentals.filter((r) => r.status === 'ACTIVE' || r.status === 'OVERDUE');
  const completedRentals = rentals.filter((r) => r.status === 'COMPLETED');

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
          Handover Desk
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-white">
          Pickup &amp; Return Management
        </h1>
        <p className="text-sm text-zinc-400">
          Release confirmed vehicles to customers, inspect returns, and verify final charges
        </p>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} />

      {/* Confirmed Reservations Ready for Pickup */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-white">
          1. Confirmed Reservations Ready For Pickup ({approvedBookings.length})
        </h2>
        {approvedBookings.length === 0 ? (
          <EmptyState title="No bookings awaiting pickup" />
        ) : (
          <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#101114] text-[11px] uppercase text-zinc-400 border-b border-white/10">
                <tr>
                  <th className="px-5 py-3">Booking</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Schedule &amp; Route</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {approvedBookings.map((r) => (
                  <tr key={r.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5 font-mono text-xs text-[#00E676]">#{r.id}</td>
                    <td className="px-5 py-3.5 text-white font-medium">{r.customerName}</td>
                    <td className="px-5 py-3.5">
                      <p className="text-white">{r.vehicleName}</p>
                      <p className="text-xs font-mono text-zinc-500">{r.licensePlate}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-zinc-300">
                      <p>
                        {formatDate(r.pickupDate)} → {formatDate(r.returnDate)}
                      </p>
                      <p className="text-zinc-500">
                        {r.pickupLocation || 'Terminal'} →{' '}
                        {r.dropOffLocation || r.pickupLocation || 'Terminal'} ({r.pickupTime || '10:00'})
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => openPickup(r)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#00C853] px-3.5 py-1.5 text-xs font-bold text-[#101114] hover:bg-[#00E676] transition"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        Record Pickup
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Active Rentals Ready For Return */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-white">
          2. Active Rentals Out With Customers ({activeRentals.length})
        </h2>
        {activeRentals.length === 0 ? (
          <EmptyState title="No active rentals currently out" />
        ) : (
          <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#101114] text-[11px] uppercase text-zinc-400 border-b border-white/10">
                <tr>
                  <th className="px-5 py-3">Rental</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Pickup Odometer</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {activeRentals.map((rr) => (
                  <tr key={rr.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5 font-mono text-xs text-[#00E676]">
                      #{rr.id} (Res #{rr.reservationId})
                    </td>
                    <td className="px-5 py-3.5 text-white font-medium">{rr.customerName}</td>
                    <td className="px-5 py-3.5">
                      <p className="text-white">{rr.vehicleName}</p>
                      <p className="text-xs font-mono text-zinc-500">{rr.licensePlate}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-zinc-300">
                      <p>{Number(rr.pickupMileage || 0).toLocaleString()} km</p>
                      <p className="text-zinc-500">{formatDateTime(rr.actualPickupTime)}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={rr.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => openReturn(rr)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#00C853] px-3.5 py-1.5 text-xs font-bold text-[#101114] hover:bg-[#00E676] transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Process Return
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Completed Rental History */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-white">
          3. Completed Rental History ({completedRentals.length})
        </h2>
        {completedRentals.length === 0 ? (
          <EmptyState title="No completed rentals yet" />
        ) : (
          <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#101114] text-[11px] uppercase text-zinc-400 border-b border-white/10">
                <tr>
                  <th className="px-5 py-3">Rental</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Distance</th>
                  <th className="px-5 py-3">Final Charge</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {completedRentals.map((rr) => (
                  <tr key={rr.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5 font-mono text-xs text-zinc-400">#{rr.id}</td>
                    <td className="px-5 py-3.5 text-white">{rr.customerName}</td>
                    <td className="px-5 py-3.5 text-zinc-300">{rr.vehicleName}</td>
                    <td className="px-5 py-3.5 text-xs text-zinc-400">
                      {Number(rr.pickupMileage || 0).toLocaleString()} →{' '}
                      {Number(rr.returnMileage || 0).toLocaleString()} km
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#00C853]">
                      {formatCurrency(rr.finalTotalCost)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={rr.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Pickup Modal */}
      <Modal
        open={Boolean(pickupTarget)}
        title={`Record Pickup — ${pickupTarget?.vehicleName}`}
        onClose={() => setPickupTarget(null)}
      >
        <form onSubmit={handlePickupSubmit} className="space-y-4">
          <FormField label="Current Odometer (km)" required>
            <input
              type="number"
              min="0"
              required
              value={pickupMileage}
              onChange={(e) => setPickupMileage(e.target.value)}
              className={inputClass(false)}
            />
          </FormField>
          <FormField label="Agreement / Document Reference">
            <input
              type="text"
              value={documentRef}
              onChange={(e) => setDocumentRef(e.target.value)}
              placeholder="HD-AGR-2026-1001"
              className={inputClass(false)}
            />
          </FormField>
          <FormField label="Pre-Rental Inspection Notes" required>
            <textarea
              rows={3}
              required
              value={pickupNotes}
              onChange={(e) => setPickupNotes(e.target.value)}
              className={inputClass(false)}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPickupTarget(null)}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#00C853] px-4 py-2 text-sm font-bold text-[#101114]"
            >
              {submitting ? 'Recording…' : 'Confirm Handover'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Return Modal */}
      <Modal
        open={Boolean(returnTarget)}
        title={`Record Return — ${returnTarget?.vehicleName}`}
        onClose={() => setReturnTarget(null)}
      >
        <form onSubmit={handleReturnSubmit} className="space-y-4">
          <FormField label="Return Odometer (km)" required>
            <input
              type="number"
              min={returnTarget?.pickupMileage || 0}
              required
              value={returnMileage}
              onChange={(e) => setReturnMileage(e.target.value)}
              className={inputClass(false)}
            />
          </FormField>
          <FormField label="Damage Fee (ETB)" required>
            <input
              type="number"
              step="0.01"
              min="0"
              required
              value={damageFee}
              onChange={(e) => setDamageFee(e.target.value)}
              className={inputClass(false)}
            />
          </FormField>
          <FormField label="Post-Rental Inspection Notes" required>
            <textarea
              rows={3}
              required
              value={returnNotes}
              onChange={(e) => setReturnNotes(e.target.value)}
              className={inputClass(false)}
            />
          </FormField>
          <label className="flex items-center gap-2 text-xs text-zinc-300">
            <input
              type="checkbox"
              checked={markMaintenance}
              onChange={(e) => setMarkMaintenance(e.target.checked)}
              className="rounded accent-emerald-500"
            />
            Send vehicle directly to MAINTENANCE for inspection
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReturnTarget(null)}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#00C853] px-4 py-2 text-sm font-bold text-[#101114]"
            >
              {submitting ? 'Finalizing…' : 'Complete Return'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
