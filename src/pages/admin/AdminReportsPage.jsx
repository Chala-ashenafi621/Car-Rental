import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { paymentService } from '../../services/paymentService';
import { reservationService } from '../../services/reservationService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';

export default function AdminReportsPage() {
  const [stats, setStats] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      adminService.getDashboardStats(),
      reservationService.listAllReservations(),
      paymentService.listAllPayments(),
    ])
      .then(([st, res, pay]) => {
        setStats(st);
        setReservations(res);
        setPayments(pay);
      })
      .catch((err) => setError(extractErrorMessage(err, 'Failed to generate reports')))
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = (rows, filename) => {
    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replaceAll('"', '""')}"`).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner label="Compiling MelaDrive reports…" />;
  if (error) return <AlertBanner variant="error" message={error} />;
  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00C853]">Business Insights</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">Reports &amp; Analytics</h1>
          <p className="text-sm text-[#A6A6A6]">Revenue insights, popular categories, and downloadable CSV ledgers in ETB.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => exportCsv(reservations, 'meladrive-reservations-report.csv')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#1D2025] px-4 py-2 text-xs font-semibold text-white hover:border-[#00C853]/50"
          >
            <Download className="w-4 h-4 text-[#00C853]" /> Export Bookings CSV
          </button>
          <button
            onClick={() => exportCsv(payments, 'meladrive-payments-report.csv')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#00C853] px-4 py-2 text-xs font-bold text-[#101114] hover:bg-[#00E676]"
          >
            <Download className="w-4 h-4" /> Export Revenue CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#1D2025] border border-white/10 p-5">
          <p className="text-xs text-[#A6A6A6]">Completed Rental Revenue</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#00C853]">{formatCurrency(stats.totalCompletedRevenue)}</p>
        </div>
        <div className="rounded-2xl bg-[#1D2025] border border-white/10 p-5">
          <p className="text-xs text-[#A6A6A6]">Verified Paid Ledger</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-white">{formatCurrency(stats.paidPaymentsTotal)}</p>
        </div>
        <div className="rounded-2xl bg-[#1D2025] border border-white/10 p-5">
          <p className="text-xs text-[#A6A6A6]">Pending Verification</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-amber-300">{formatCurrency(stats.pendingPaymentsTotal)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10">
            <h2 className="font-display font-bold text-white">Category Performance</h2>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-[#101114] text-[11px] uppercase text-[#A6A6A6] border-b border-white/10">
              <tr>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Fleet</th>
                <th className="px-5 py-3">Bookings</th>
                <th className="px-5 py-3">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {(stats.categoryBreakdown || []).map((c) => (
                <tr key={c.categoryName} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3 font-semibold text-white">{c.categoryName}</td>
                  <td className="px-5 py-3 text-[#A6A6A6]">{c.vehicleCount}</td>
                  <td className="px-5 py-3 text-white">{c.bookingsCount}</td>
                  <td className="px-5 py-3 font-bold text-[#00C853]">{formatCurrency(c.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10">
            <h2 className="font-display font-bold text-white">Monthly Performance</h2>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-[#101114] text-[11px] uppercase text-[#A6A6A6] border-b border-white/10">
              <tr>
                <th className="px-5 py-3">Month</th>
                <th className="px-5 py-3">Bookings</th>
                <th className="px-5 py-3">Revenue (ETB)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {(stats.monthlyStats || []).map((m) => (
                <tr key={m.month} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3 font-mono text-zinc-200">{m.month}</td>
                  <td className="px-5 py-3 text-white font-semibold">{m.bookingsCount}</td>
                  <td className="px-5 py-3 font-bold text-[#00C853]">{formatCurrency(m.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
