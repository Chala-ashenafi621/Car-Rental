import { useEffect, useState } from 'react';
import { Camera, CheckCircle2, ImagePlus, UploadCloud, X } from 'lucide-react';
import { rentalService } from '../../services/rentalService';
import { returnService } from '../../services/returnService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import AlertBanner from '../../components/AlertBanner';
import { inputClass } from '../../components/FormField';

export default function CustomerRentalsPage() {
  const [rentals, setRentals] = useState([]);
  const [returnRequests, setReturnRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal state for submitting a return request
  const [selectedRental, setSelectedRental] = useState(null);
  const [reportedMileage, setReportedMileage] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [rnt, reqs] = await Promise.all([
        rentalService.listMyRentals(),
        returnService.listMy().catch(() => []),
      ]);
      setRentals(rnt);
      setReturnRequests(reqs);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load rental history'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openModal = (rr) => {
    setSelectedRental(rr);
    setReportedMileage(rr.pickupMileage != null ? String(rr.pickupMileage) : '');
    setCustomerNotes('');
    setFiles([]);
    setError('');
  };

  const handleSubmitReturn = async (e) => {
    e.preventDefault();
    if (!selectedRental) return;
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      await returnService.submitReturnRequest(selectedRental.id, {
        reportedMileage,
        customerNotes: customerNotes.trim(),
        files,
      });
      setSuccess(
        `Return request submitted for Rental #${selectedRental.id}. An administrator will review your photos and physically verify the vehicle.`
      );
      setSelectedRental(null);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to submit return request'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading rental history…" />;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00C853]">My Trips &amp; Returns</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-white">Booking &amp; Rental History</h1>
        <p className="text-sm text-zinc-400">
          Submit a return request with vehicle photos when returning a car. Rentals close only after administrator physical verification.
        </p>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} />

      {rentals.length === 0 ? (
        <EmptyState
          title="No rental records yet"
          description="Once our rental staff release an approved vehicle to you, the active record appears here."
        />
      ) : (
        <div className="space-y-4">
          {rentals.map((rr) => {
            const linkedReq = returnRequests.find((q) => q.rentalRecordId === rr.id);
            const canSubmitReturn = rr.status === 'ACTIVE' || rr.status === 'OVERDUE';

            return (
              <div key={rr.id} className="rounded-2xl bg-[#1D2025] border border-white/10 p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/10">
                  <div>
                    <p className="font-display text-lg font-bold text-white">
                      {rr.vehicleName}{' '}
                      <span className="font-mono text-xs font-normal text-zinc-400">
                        ({rr.licensePlate})
                      </span>
                    </p>
                    <p className="text-xs text-zinc-500">
                      Rental #{rr.id} · Reservation #{rr.reservationId}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={rr.status} />
                    {canSubmitReturn && (
                      <button
                        type="button"
                        onClick={() => openModal(rr)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#00C853] px-3.5 py-1.5 text-xs font-bold text-[#101114] hover:bg-[#00E676] transition"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        Submit Return Request
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-zinc-300">
                  <div className="rounded-xl bg-[#101114] border border-white/5 p-3.5">
                    <p className="font-bold uppercase tracking-wider text-zinc-400 mb-1">Actual Pickup</p>
                    <p className="text-white">{formatDateTime(rr.actualPickupTime)}</p>
                    <p className="text-zinc-500 mt-0.5">
                      Odometer: {Number(rr.pickupMileage || 0).toLocaleString()} km
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#101114] border border-white/5 p-3.5">
                    <p className="font-bold uppercase tracking-wider text-zinc-400 mb-1">Actual Return</p>
                    <p className="text-white">{formatDateTime(rr.actualReturnTime || rr.returnRequestedAt)}</p>
                    {rr.returnMileage != null && (
                      <p className="text-zinc-500 mt-0.5">
                        Odometer: {Number(rr.returnMileage).toLocaleString()} km
                      </p>
                    )}
                  </div>
                  <div className="rounded-xl bg-[#101114] border border-white/5 p-3.5">
                    <p className="font-bold uppercase tracking-wider text-zinc-400 mb-1">Charges</p>
                    <p>Base: {formatCurrency(rr.baseEstimatedCost)}</p>
                    <p className="text-zinc-400 mt-0.5">
                      Late: {formatCurrency(rr.lateFee)} · Damage: {formatCurrency(rr.damageFee)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#101114] border border-white/5 p-3.5">
                    <p className="font-bold uppercase tracking-wider text-zinc-400 mb-1">Final Total</p>
                    <p className="font-display text-lg font-extrabold text-[#00C853]">
                      {rr.finalTotalCost != null
                        ? formatCurrency(rr.finalTotalCost)
                        : 'Pending verification'}
                    </p>
                  </div>
                </div>

                {linkedReq && (
                  <div className="rounded-xl bg-[#101114] border border-[#00C853]/25 p-4 space-y-2.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-white flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#00C853]" />
                        Return Verification Request #{linkedReq.id}
                      </p>
                      <StatusBadge status={linkedReq.verificationStatus} />
                    </div>
                    {linkedReq.customerNotes && (
                      <p className="text-zinc-300">Your note: {linkedReq.customerNotes}</p>
                    )}
                    {linkedReq.inspectionNotes && (
                      <p className="text-emerald-200/90">Admin inspection: {linkedReq.inspectionNotes}</p>
                    )}
                    {linkedReq.photoUrls?.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {linkedReq.photoUrls.map((url, idx) => (
                          <a key={idx} href={url} target="_blank" rel="noreferrer" className="block w-20 h-14 rounded-lg overflow-hidden border border-white/15">
                            <img src={url} alt={`Return photo ${idx + 1}`} className="w-full h-full object-cover" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Return Request Modal */}
      {selectedRental && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#1D2025] border border-white/15 shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#00C853]">Return Verification</p>
                <h2 className="font-display text-xl font-bold text-white">
                  {selectedRental.vehicleName}
                </h2>
              </div>
              <button type="button" onClick={() => setSelectedRental(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReturn} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Current Odometer Mileage (km, pickup was {Number(selectedRental.pickupMileage || 0).toLocaleString()} km)
                </label>
                <input
                  type="number"
                  min={selectedRental.pickupMileage || 0}
                  value={reportedMileage}
                  onChange={(e) => setReportedMileage(e.target.value)}
                  className={inputClass(false)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Return Photographs (JPG, PNG, WEBP — max 6 files, 5 MB each)
                </label>
                <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-white/15 bg-[#101114] px-4 py-6 cursor-pointer hover:border-[#00C853]/60 transition">
                  <ImagePlus className="w-6 h-6 text-[#00C853]" />
                  <span className="text-xs text-zinc-300">
                    {files.length > 0
                      ? `${files.length} photo(s) selected`
                      : 'Click to attach front, rear, side, and interior photos'}
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 6))}
                  />
                </label>
                {files.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {files.map((f, i) => (
                      <span key={i} className="rounded-lg bg-[#101114] border border-white/10 px-2 py-1 text-[11px] text-zinc-300">
                        {f.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Condition Notes</label>
                <textarea
                  rows={3}
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  placeholder="Fuel level, drop-off location, any scratches or issues…"
                  className={inputClass(false)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedRental(null)}
                  className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#00C853] px-5 py-2 text-xs font-bold text-[#101114] hover:bg-[#00E676] disabled:opacity-50"
                >
                  <UploadCloud className="w-4 h-4" />
                  {submitting ? 'Submitting…' : 'Submit Return Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
