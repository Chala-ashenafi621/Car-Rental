import { useEffect, useState } from 'react';
import { rentalService } from '../../services/rentalService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function AdminRentalsPage() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    rentalService
      .listAllRentals()
      .then(setRentals)
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load rental records')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading rental records…" />;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
          Handover Audit
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-white">Rental Records</h1>
        <p className="text-sm text-zinc-400">
          Audit physical pickups, return inspections, odometer logs, and late/damage fees
        </p>
      </div>

      <AlertBanner variant="error" message={error} />

      {rentals.length === 0 ? (
        <EmptyState title="No rental records yet" />
      ) : (
        <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#101114] text-[11px] font-bold uppercase tracking-wider text-zinc-400 border-b border-white/10">
              <tr>
                <th className="px-4 py-3.5">Rental / Doc Ref</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Vehicle</th>
                <th className="px-4 py-3.5">Pickup / Return</th>
                <th className="px-4 py-3.5">Mileage</th>
                <th className="px-4 py-3.5">Total</th>
                <th className="px-4 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rentals.map((rr) => (
                <tr key={rr.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3.5 font-mono text-xs text-[#00E676]">
                    #{rr.id} <span className="text-[#A6A6A6]">/ Res #{rr.reservationId}</span>
                    {rr.documentReference && (
                      <p className="text-[10px] text-[#A6A6A6] mt-0.5">{rr.documentReference}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-white">{rr.customerName}</td>
                  <td className="px-4 py-3.5">
                    <p className="text-white">{rr.vehicleName}</p>
                    <p className="text-xs font-mono text-zinc-500">{rr.licensePlate}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-zinc-400">
                    <p>Out: {formatDateTime(rr.actualPickupTime)}</p>
                    <p>In: {formatDateTime(rr.actualReturnTime)}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-zinc-300">
                    {Number(rr.pickupMileage || 0).toLocaleString()} →{' '}
                    {rr.returnMileage != null ? `${Number(rr.returnMileage).toLocaleString()} km` : '—'}
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    <p className="font-bold text-[#00C853]">
                      {rr.finalTotalCost != null
                        ? formatCurrency(rr.finalTotalCost)
                        : formatCurrency(rr.baseEstimatedCost)}
                    </p>
                    {(Number(rr.lateFee) > 0 || Number(rr.damageFee) > 0) && (
                      <p className="text-amber-300">
                        +{formatCurrency(rr.lateFee)} late / +{formatCurrency(rr.damageFee)} dmg
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={rr.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
