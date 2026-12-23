import { useEffect, useState } from 'react';
import { CheckCircle2, Plus } from 'lucide-react';
import { rentalService } from '../../services/rentalService';
import { vehicleService } from '../../services/vehicleService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate, todayIso } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Modal from '../../components/Modal';
import FormField, { inputClass } from '../../components/FormField';

export default function StaffMaintenancePage() {
  const [logs, setLogs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [vehicleId, setVehicleId] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(todayIso());
  const [endDate, setEndDate] = useState('');
  const [nextServiceDate, setNextServiceDate] = useState('');
  const [cost, setCost] = useState('0');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [mLogs, fleet] = await Promise.all([
        rentalService.listMaintenance(),
        vehicleService.listVehicles({ status: 'ALL' }),
      ]);
      setLogs(mLogs);
      const activeFleet = fleet.filter(
        (v) => v.status !== 'RETIRED' && v.status !== 'PENDING_APPROVAL'
      );
      setVehicles(activeFleet);
      if (activeFleet.length && !vehicleId) setVehicleId(String(activeFleet[0].id));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load inspection logs'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await rentalService.reportMaintenance({
        vehicleId: Number(vehicleId),
        description: description.trim(),
        startDate,
        endDate: endDate || null,
        nextServiceDate: nextServiceDate || null,
        cost: Number(cost || 0),
      });
      setSuccess('Inspection / maintenance log created and vehicle placed into MAINTENANCE.');
      setModalOpen(false);
      setDescription('');
      setEndDate('');
      setNextServiceDate('');
      setCost('0');
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to log maintenance'));
    } finally {
      setSaving(false);
    }
  };

  const handleReturnToAvailable = async (v) => {
    setError('');
    setSuccess('');
    try {
      await vehicleService.updateVehicleStatus(v.id, 'AVAILABLE');
      setSuccess(`${v.year} ${v.make} ${v.model} passed inspection and is AVAILABLE.`);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update vehicle availability'));
    }
  };

  if (loading) return <LoadingSpinner label="Loading vehicle inspection records…" />;

  const maintenanceVehicles = vehicles.filter((v) => v.status === 'MAINTENANCE');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
            Fleet Readiness
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">
            Vehicle Inspection &amp; Maintenance
          </h1>
          <p className="text-sm text-zinc-400">
            Report damage, schedule servicing, and clear inspected vehicles back to AVAILABLE
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#00C853] px-4 py-2.5 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition"
        >
          <Plus className="w-4 h-4" />
          Report Inspection Issue
        </button>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} />

      {maintenanceVehicles.length > 0 && (
        <div className="rounded-2xl bg-[#1D2025] border border-amber-500/30 p-5 space-y-3">
          <h2 className="font-display text-sm font-bold text-amber-300">
            Currently In Service ({maintenanceVehicles.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {maintenanceVehicles.map((v) => (
              <div
                key={v.id}
                className="rounded-xl bg-[#101114] border border-white/10 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-white text-sm">
                    {v.year} {v.make} {v.model}
                  </p>
                  <p className="text-xs font-mono text-zinc-400">{v.licensePlate}</p>
                </div>
                <button
                  onClick={() => handleReturnToAvailable(v)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#00C853] px-3 py-1.5 text-xs font-bold text-[#101114] hover:bg-[#00E676] transition"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mark Available
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {logs.length === 0 ? (
        <EmptyState title="No inspection or maintenance logs recorded" />
      ) : (
        <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#101114] text-[11px] font-bold uppercase tracking-wider text-zinc-400 border-b border-white/10">
              <tr>
                <th className="px-5 py-3.5">Vehicle</th>
                <th className="px-5 py-3.5">Issue / Inspection Summary</th>
                <th className="px-5 py-3.5">Dates / Next Service</th>
                <th className="px-5 py-3.5">Service Cost</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-white">{log.vehicleName}</p>
                    <p className="text-xs font-mono text-zinc-500">{log.licensePlate}</p>
                  </td>
                  <td className="px-5 py-3.5 text-zinc-300">{log.description}</td>
                  <td className="px-5 py-3.5 text-xs text-zinc-400">
                    <p>{formatDate(log.startDate)} → {log.endDate ? formatDate(log.endDate) : 'Open'}</p>
                    {log.nextServiceDate && (
                      <p className="text-[#00C853] mt-0.5">Next: {formatDate(log.nextServiceDate)}</p>
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-bold text-[#00C853]">
                    {formatCurrency(log.cost)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={log.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} title="Report Vehicle Inspection / Maintenance" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Vehicle" required>
            <select
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className={inputClass(false)}
            >
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.year} {v.make} {v.model} ({v.licensePlate})
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Issue Description" required>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brake pad check, detailing, windshield chip repair..."
              className={inputClass(false)}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Start Date" required>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={inputClass(false)}
              />
            </FormField>
            <FormField label="Expected End Date">
              <input
                type="date"
                min={startDate}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={inputClass(false)}
              />
            </FormField>
          </div>
          <FormField label="Next Scheduled Service Date">
            <input
              type="date"
              min={startDate}
              value={nextServiceDate}
              onChange={(e) => setNextServiceDate(e.target.value)}
              className={inputClass(false)}
            />
          </FormField>
          <FormField label="Estimated Service Cost (ETB)">
            <input
              type="number"
              min="0"
              step="0.01"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              className={inputClass(false)}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#00C853] px-5 py-2 text-sm font-bold text-[#101114]"
            >
              {saving ? 'Logging…' : 'Submit Report'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
