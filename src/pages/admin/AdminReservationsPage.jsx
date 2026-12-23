import { useEffect, useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, Search, User, XCircle } from 'lucide-react';
import { reservationService } from '../../services/reservationService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import FormField, { inputClass } from '../../components/FormField';
import { ETHIOPIAN_LOCATIONS } from '../../utils/formatters';

const STATUS_FILTERS = ['ALL', 'PENDING', 'APPROVED', 'ACTIVE', 'COMPLETED', 'REJECTED', 'CANCELLED'];

const LABEL_MAP = {
  APPROVED: 'CONFIRMED',
};

export default function AdminReservationsPage({ defaultStatus = 'ALL', title = 'Booking Management' }) {
  const [statusFilter, setStatusFilter] = useState(defaultStatus);
  const [query, setQuery] = useState('');
  const [destinationFilter, setDestinationFilter] = useState('');
  const [reservations, setReservations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [rejectTarget, setRejectTarget] = useState(null);
  const [reason, setReason] = useState('');
  const [acting, setActing] = useState(false);

  const load = async (filter = statusFilter) => {
    setLoading(true);
    try {
      const params = filter === 'ALL' ? {} : { status: filter };
      const data = await reservationService.listAllReservations(params);
      setReservations(data);
      if (data.length && !data.some((d) => d.id === selectedId)) {
        setSelectedId(data[0].id);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load reservations'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setStatusFilter(defaultStatus);
  }, [defaultStatus]);

  useEffect(() => {
    load(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reservations.filter((r) => {
      const pickupLocation = r.pickupLocation?.toLowerCase() || '';
      const dropOffLocation = r.dropOffLocation?.toLowerCase() || '';
      const matchesDestination =
        !destinationFilter ||
        r.pickupLocation === destinationFilter ||
        r.dropOffLocation === destinationFilter;
      const matchesQuery =
        !q ||
        String(r.id).includes(q) ||
        r.customerName?.toLowerCase().includes(q) ||
        r.customerEmail?.toLowerCase().includes(q) ||
        r.vehicleName?.toLowerCase().includes(q) ||
        r.licensePlate?.toLowerCase().includes(q) ||
        pickupLocation.includes(q) ||
        dropOffLocation.includes(q);
      return matchesDestination && matchesQuery;
    });
  }, [reservations, query, destinationFilter]);

  const selected = filtered.find((r) => r.id === selectedId) || filtered[0] || null;

  const handleApprove = async (id) => {
    setActing(true);
    setError('');
    setSuccess('');
    try {
      await reservationService.approveReservation(id);
      setSuccess(`Reservation #${id} confirmed.`);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to approve reservation'));
    } finally {
      setActing(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Rejection reason is required.');
      return;
    }
    setActing(true);
    setError('');
    setSuccess('');
    try {
      await reservationService.rejectReservation(rejectTarget.id, reason.trim());
      setSuccess(`Reservation #${rejectTarget.id} rejected.`);
      setRejectTarget(null);
      setReason('');
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to reject reservation'));
    } finally {
      setActing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
            Reservations Desk
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">{title}</h1>
          <p className="text-sm text-zinc-400">
            Review booking schedules, pickup hubs, and approve or reject requests
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search customer, car, destination, #id…"
              className="w-full rounded-xl border border-white/10 bg-[#1D2025] pl-9 pr-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter bookings by destination"
            value={destinationFilter}
            onChange={(e) => setDestinationFilter(e.target.value)}
            className={`${inputClass(false)} sm:w-56`}
          >
            <option value="">All destinations</option>
            {ETHIOPIAN_LOCATIONS.map((location) => (
              <option key={location} value={location}>{location}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition border ${
              statusFilter === st
                ? 'bg-[#00C853] text-[#101114] border-emerald-500 shadow-[0_0_16px_rgba(34,197,94,0.28)]'
                : 'bg-[#1D2025] border-white/10 text-zinc-400 hover:text-white hover:border-white/25'
            }`}
          >
            {LABEL_MAP[st] || st}
          </button>
        ))}
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} />

      {loading ? (
        <LoadingSpinner label="Loading bookings…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching reservations"
          description="Try selecting another status filter or clearing your search."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Split Left: Booking Cards */}
          <div className="lg:col-span-7 space-y-3">
            {filtered.map((r) => {
              const isSelected = selected?.id === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedId(r.id)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all ${
                    isSelected
                      ? 'bg-[#161A23] border-[#00C853]/60 shadow-[0_0_25px_rgba(34,197,94,0.12)]'
                      : 'bg-[#1D2025] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#00C853]/15 border border-[#00C853]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#00E676]">
                        {formatDate(r.pickupDate)} · {r.pickupTime || '10:00'}
                      </span>
                      <span className="font-mono text-xs text-zinc-500">REF #{r.id}</span>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-display font-bold text-white">{r.vehicleName}</p>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {r.customerName} · {r.rentalDays} day(s)
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {r.pickupLocation || 'Main Terminal'} →{' '}
                        {r.dropOffLocation || r.pickupLocation || 'Main Terminal'}
                      </p>
                    </div>
                    <p className="font-display text-lg font-extrabold text-[#00C853]">
                      {formatCurrency(r.totalEstimatedCost)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Split Right: Selected Booking Inspector */}
          {selected && (
            <div className="lg:col-span-5 rounded-2xl bg-[#1D2025] border border-white/15 p-6 sticky top-24 space-y-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
                <div>
                  <p className="font-mono text-xs text-[#00C853]">RESERVATION #{selected.id}</p>
                  <h2 className="mt-1 font-display text-xl font-bold text-white">
                    {selected.vehicleName}
                  </h2>
                  <p className="text-xs font-mono text-zinc-400">{selected.licensePlate}</p>
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <div className="space-y-3 text-sm">
                <div className="rounded-xl bg-[#101114] border border-white/10 p-3.5 flex items-center gap-3">
                  <User className="w-4 h-4 text-[#00C853] shrink-0" />
                  <div>
                    <p className="font-semibold text-white">{selected.customerName}</p>
                    <p className="text-xs text-zinc-400">{selected.customerEmail}</p>
                  </div>
                </div>

                <div className="rounded-xl bg-[#101114] border border-white/10 p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="flex items-center gap-1.5 text-zinc-400">
                      <Calendar className="w-3.5 h-3.5 text-[#00C853]" />
                      Schedule
                    </span>
                    <span className="font-semibold text-white">
                      {formatDate(selected.pickupDate)} → {formatDate(selected.returnDate)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="flex items-center gap-1.5 text-zinc-400">
                      <Clock className="w-3.5 h-3.5 text-[#00C853]" />
                      Pickup Time / Duration
                    </span>
                    <span>
                      {selected.pickupTime || '10:00'} · {selected.rentalDays} day(s)
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-2 text-zinc-300">
                    <span className="flex items-center gap-1.5 text-zinc-400 shrink-0">
                      <MapPin className="w-3.5 h-3.5 text-[#00C853]" />
                      Route
                    </span>
                    <span className="text-right">
                      {selected.pickupLocation || 'Main Terminal'} →{' '}
                      {selected.dropOffLocation || selected.pickupLocation || 'Main Terminal'}
                    </span>
                  </div>
                </div>

                {selected.notes && (
                  <div className="rounded-xl bg-[#101114] border border-white/10 p-3.5 text-xs">
                    <p className="text-zinc-400 font-semibold mb-1">Client Notes</p>
                    <p className="text-zinc-200">{selected.notes}</p>
                  </div>
                )}

                {selected.rejectionReason && (
                  <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-xs text-rose-300">
                    Rejection Reason: {selected.rejectionReason}
                  </div>
                )}

                <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-zinc-400">
                    Estimated Total ({formatCurrency(selected.dailyRateSnapshot)}/day)
                  </span>
                  <span className="font-display text-2xl font-extrabold text-[#00C853]">
                    {formatCurrency(selected.totalEstimatedCost)}
                  </span>
                </div>
              </div>

              {selected.status === 'PENDING' && (
                <div className="flex gap-3 pt-2">
                  <button
                    disabled={acting}
                    onClick={() => handleApprove(selected.id)}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#00C853] px-4 py-2.5 text-sm font-bold text-[#101114] hover:bg-[#00E676] disabled:opacity-50 transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve Booking
                  </button>
                  <button
                    disabled={acting}
                    onClick={() => {
                      setRejectTarget(selected);
                      setReason('');
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm font-bold text-rose-300 hover:bg-rose-500/20 disabled:opacity-50 transition"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <Modal
        open={Boolean(rejectTarget)}
        title={`Reject Reservation #${rejectTarget?.id}`}
        onClose={() => setRejectTarget(null)}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <FormField label="Rejection Reason" required>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain why this reservation cannot be approved..."
              className={inputClass(false)}
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={acting}
              className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-bold text-white hover:bg-rose-600 disabled:opacity-50"
            >
              {acting ? 'Rejecting…' : 'Confirm Rejection'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
