import { useEffect, useState } from 'react';
import { Camera, CheckCircle2, Eye, X, XCircle } from 'lucide-react';
import { returnService } from '../../services/returnService';
import { extractErrorMessage } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { inputClass } from '../../components/FormField';

export default function AdminReturnsPage() {
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal state
  const [activeReq, setActiveReq] = useState(null);
  const [mode, setMode] = useState('approve'); // 'approve' | 'reject'
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [damageDetected, setDamageDetected] = useState(false);
  const [damageDescription, setDamageDescription] = useState('');
  const [missingEquipment, setMissingEquipment] = useState('');
  const [damageFee, setDamageFee] = useState('0');
  const [verifiedMileage, setVerifiedMileage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setRequests(await returnService.listAll(statusFilter));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load return verification requests'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const handleMarkInspect = async (req) => {
    setError('');
    setSuccess('');
    try {
      await returnService.markUnderInspection(req.id, 'Physical vehicle inspection started');
      setSuccess(`Return request #${req.id} is now UNDER_INSPECTION.`);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update inspection state'));
    }
  };

  const openReviewModal = (req, reviewMode) => {
    setActiveReq(req);
    setMode(reviewMode);
    setInspectionNotes('');
    setDamageDetected(false);
    setDamageDescription('');
    setMissingEquipment('');
    setDamageFee('0');
    setVerifiedMileage(req.reportedMileage != null ? String(req.reportedMileage) : '');
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!activeReq) return;
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const payload = {
        inspectionNotes: inspectionNotes.trim(),
        damageDetected,
        damageDescription: damageDetected ? damageDescription.trim() : null,
        missingEquipment: missingEquipment.trim() || null,
        damageFee: Number(damageFee || 0),
        verifiedMileage: verifiedMileage ? Number(verifiedMileage) : null,
      };
      if (mode === 'approve') {
        await returnService.approve(activeReq.id, payload);
        setSuccess(
          `Return #${activeReq.id} approved! Vehicle moved to ${damageDetected ? 'MAINTENANCE' : 'AVAILABLE'}.`
        );
      } else {
        await returnService.reject(activeReq.id, payload);
        setSuccess(`Return #${activeReq.id} rejected and rental status restored.`);
      }
      setActiveReq(null);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, `Failed to ${mode} return request`));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading return verification queue…" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00C853]">
            Physical Return Verification
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white flex items-center gap-2">
            <Camera className="w-6 h-6 text-[#00C853]" /> Return Requests &amp; Inspections
          </h1>
          <p className="text-sm text-[#A6A6A6]">
            Inspect uploaded return photographs, verify physical vehicle condition, record damage, and approve or reject returns.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#1D2025] px-3 py-2 text-xs text-white"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending Verification</option>
          <option value="UNDER_INSPECTION">Under Inspection</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} />

      {requests.length === 0 ? (
        <EmptyState title="No return requests found" description="Customer return submissions with photos will appear here." />
      ) : (
        <div className="space-y-4">
          {requests.map((rr) => {
            const isOpen = rr.verificationStatus === 'PENDING' || rr.verificationStatus === 'UNDER_INSPECTION';
            return (
              <div key={rr.id} className="rounded-2xl bg-[#1D2025] border border-white/10 p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-white/10">
                  <div>
                    <p className="font-display text-lg font-bold text-white">
                      {rr.vehicleName}{' '}
                      <span className="font-mono text-xs font-normal text-zinc-400">({rr.licensePlate})</span>
                    </p>
                    <p className="text-xs text-[#A6A6A6]">
                      Return #{rr.id} · Rental #{rr.rentalRecordId} · Customer: {rr.customerName} ({rr.customerEmail})
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      Submitted: {formatDateTime(rr.submittedAt)} · Reported Mileage: {rr.reportedMileage != null ? `${Number(rr.reportedMileage).toLocaleString()} km` : '—'}
                    </p>
                  </div>
                  <StatusBadge status={rr.verificationStatus} />
                </div>

                {rr.customerNotes && (
                  <p className="text-xs text-zinc-200 bg-[#101114] border border-white/5 rounded-xl p-3">
                    <span className="font-bold text-[#00C853]">Customer Note:</span> {rr.customerNotes}
                  </p>
                )}

                {rr.photoUrls?.length > 0 ? (
                  <div className="flex flex-wrap gap-2.5">
                    {rr.photoUrls.map((url, idx) => (
                      <a
                        key={idx}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="block w-32 h-24 rounded-xl overflow-hidden border border-white/15 hover:border-[#00C853] transition"
                      >
                        <img src={url} alt={`Return inspection ${idx + 1}`} className="w-full h-full object-cover" />
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-amber-300">No photographs were uploaded with this return request.</p>
                )}

                {rr.inspectionNotes && (
                  <div className="rounded-xl bg-[#101114] border border-white/10 p-3 text-xs text-zinc-300 space-y-1">
                    <p><strong className="text-white">Inspection Notes:</strong> {rr.inspectionNotes}</p>
                    {rr.damageDetected && (
                      <p className="text-rose-300"><strong>Damage Detected:</strong> {rr.damageDescription || 'Recorded'} (Fee: ETB {Number(rr.damageFee || 0).toLocaleString()})</p>
                    )}
                    {rr.missingEquipment && <p className="text-amber-300"><strong>Missing Equipment:</strong> {rr.missingEquipment}</p>}
                  </div>
                )}

                {isOpen && (
                  <div className="flex flex-wrap justify-end gap-2 pt-2">
                    {rr.verificationStatus === 'PENDING' && (
                      <button
                        type="button"
                        onClick={() => handleMarkInspect(rr)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-2 text-xs font-bold text-sky-300 hover:bg-sky-500/20"
                      >
                        <Eye className="w-3.5 h-3.5" /> Start Inspection
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openReviewModal(rr, 'reject')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject Return
                    </button>
                    <button
                      type="button"
                      onClick={() => openReviewModal(rr, 'approve')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#00C853] px-4 py-2 text-xs font-bold text-[#101114] hover:bg-[#00E676]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve Return
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#1D2025] border border-white/15 p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#00C853]">
                  {mode === 'approve' ? 'Approve Physical Return' : 'Reject Return Request'}
                </p>
                <h2 className="font-display text-lg font-bold text-white">
                  Return #{activeReq.id} — {activeReq.vehicleName}
                </h2>
              </div>
              <button onClick={() => setActiveReq(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmitReview} className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-300 font-semibold block mb-1">Inspection Notes {mode === 'reject' ? '*' : ''}</label>
                <textarea
                  rows={3}
                  required={mode === 'reject'}
                  value={inspectionNotes}
                  onChange={(e) => setInspectionNotes(e.target.value)}
                  placeholder={mode === 'approve' ? 'Exterior, interior, fuel, and equipment verified.' : 'Explain why the return request is rejected…'}
                  className={inputClass(false)}
                />
              </div>

              {mode === 'approve' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-zinc-300 block mb-1">Verified Mileage (km)</label>
                      <input type="number" value={verifiedMileage} onChange={(e) => setVerifiedMileage(e.target.value)} className={inputClass(false)} />
                    </div>
                    <div>
                      <label className="text-zinc-300 block mb-1">Damage Fee (ETB)</label>
                      <input type="number" min="0" step="0.01" value={damageFee} onChange={(e) => setDamageFee(e.target.value)} className={inputClass(false)} />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={damageDetected}
                      onChange={(e) => setDamageDetected(e.target.checked)}
                      className="rounded border-white/20"
                    />
                    Damage detected (automatically moves vehicle to MAINTENANCE)
                  </label>
                  {damageDetected && (
                    <input
                      type="text"
                      value={damageDescription}
                      onChange={(e) => setDamageDescription(e.target.value)}
                      placeholder="Describe damage found…"
                      className={inputClass(false)}
                      required
                    />
                  )}
                  <input
                    type="text"
                    value={missingEquipment}
                    onChange={(e) => setMissingEquipment(e.target.value)}
                    placeholder="Missing equipment (if any)…"
                    className={inputClass(false)}
                  />
                </>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setActiveReq(null)} className="rounded-xl border border-white/15 px-4 py-2 text-zinc-200">Cancel</button>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`rounded-xl px-5 py-2 font-bold disabled:opacity-50 ${
                    mode === 'approve' ? 'bg-[#00C853] text-[#101114]' : 'bg-rose-500 text-white'
                  }`}
                >
                  {submitting ? 'Saving…' : mode === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
