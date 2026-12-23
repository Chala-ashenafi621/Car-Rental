import { useEffect, useState } from 'react';
import { CreditCard } from 'lucide-react';
import { paymentService } from '../../services/paymentService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import AlertBanner from '../../components/AlertBanner';

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    paymentService
      .listMyPayments()
      .then(setPayments)
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load payment history')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading payment history…" />;

  const totalPaid = payments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Payment History</h1>
          <p className="text-sm text-[#A6A6A6]">
            Receipts, transaction references, and ETB settlement statuses.
          </p>
        </div>
        <div className="rounded-xl bg-[#1D2025] border border-[#00C853]/35 px-4 py-2.5 flex items-center gap-3">
          <CreditCard className="w-5 h-5 text-[#00C853]" />
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#A6A6A6]">Total Verified Paid</p>
            <p className="font-display text-lg font-extrabold text-[#00C853]">
              {formatCurrency(totalPaid)}
            </p>
          </div>
        </div>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />

      {payments.length === 0 ? (
        <EmptyState
          title="No payment records yet"
          description="Submitted payments for your MelaDrive reservations will appear here."
        />
      ) : (
        <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#101114] text-[11px] font-bold uppercase tracking-wider text-[#A6A6A6] border-b border-white/10">
              <tr>
                <th className="px-5 py-3.5">Reference</th>
                <th className="px-5 py-3.5">Reservation / Vehicle</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Amount (ETB)</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-4 font-mono text-xs text-[#00E676]">
                    {p.transactionReference}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-white">{p.vehicleName}</p>
                    <p className="text-xs text-[#A6A6A6]">Reservation #{p.reservationId}</p>
                  </td>
                  <td className="px-5 py-4 text-zinc-200 capitalize">
                    {String(p.paymentMethod || '').toLowerCase().replace('_', ' ')}
                  </td>
                  <td className="px-5 py-4 font-bold text-white">{formatCurrency(p.amount)}</td>
                  <td className="px-5 py-4"><StatusBadge status={p.status} /></td>
                  <td className="px-5 py-4 text-xs text-[#A6A6A6]">{formatDateTime(p.paidAt || p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
