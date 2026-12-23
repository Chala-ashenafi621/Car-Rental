import { useEffect, useState } from 'react';
import { CreditCard } from 'lucide-react';
import { paymentService } from '../../services/paymentService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async (filter = statusFilter) => {
    setLoading(true);
    try {
      const data = await paymentService.listAllPayments(filter === 'ALL' ? {} : { status: filter });
      setPayments(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load payment records'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleStatusChange = async (paymentId, nextStatus) => {
    setError('');
    setSuccess('');
    try {
      await paymentService.updatePaymentStatus(paymentId, nextStatus);
      setSuccess(`Payment #${paymentId} updated to ${nextStatus}.`);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update payment status'));
    }
  };

  const totalPaid = payments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
            Financial Ledger
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">Payment Management</h1>
          <p className="text-sm text-zinc-400">
            Monitor customer transactions, confirm cash/bank settlements, and issue refunds
          </p>
        </div>

        <div className="rounded-xl bg-[#1D2025] border border-[#00C853]/30 px-4 py-2.5 flex items-center gap-3">
          <CreditCard className="w-5 h-5 text-[#00C853]" />
          <div>
            <p className="text-[10px] uppercase tracking-wider text-zinc-400">Settled In View</p>
            <p className="font-display text-lg font-extrabold text-[#00C853]">
              {formatCurrency(totalPaid)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['ALL', 'PAID', 'PENDING', 'REFUNDED', 'FAILED'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition ${
              statusFilter === st
                ? 'bg-[#00C853] text-[#101114] border-emerald-500'
                : 'bg-[#1D2025] text-zinc-400 border-white/10 hover:text-white'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} />

      {loading ? (
        <LoadingSpinner label="Loading transactions…" />
      ) : payments.length === 0 ? (
        <EmptyState title="No payment transactions found" />
      ) : (
        <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#101114] text-[11px] font-bold uppercase tracking-wider text-zinc-400 border-b border-white/10">
              <tr>
                <th className="px-5 py-3.5">Reference</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Vehicle / Booking</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <p className="font-mono text-xs text-[#00E676]">{p.transactionReference}</p>
                    <p className="text-[11px] text-zinc-500">{formatDateTime(p.paidAt || p.createdAt)}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-white">{p.customerName}</p>
                    <p className="text-xs text-zinc-500">{p.customerEmail}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="text-zinc-200">{p.vehicleName}</p>
                    <p className="text-xs text-zinc-500">Reservation #{p.reservationId}</p>
                  </td>
                  <td className="px-5 py-3.5 text-zinc-300 capitalize">
                    {String(p.paymentMethod || '').toLowerCase().replace('_', ' ')}
                  </td>
                  <td className="px-5 py-3.5 font-bold text-white">{formatCurrency(p.amount)}</td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <select
                      value={p.status}
                      onChange={(e) => handleStatusChange(p.id, e.target.value)}
                      className="rounded-lg border border-white/15 bg-[#101114] px-2.5 py-1.5 text-xs text-white"
                      aria-label={`Update status for ${p.transactionReference}`}
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="PAID">PAID</option>
                      <option value="REFUNDED">REFUNDED</option>
                      <option value="FAILED">FAILED</option>
                    </select>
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
