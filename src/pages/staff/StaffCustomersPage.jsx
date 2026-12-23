import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { reservationService } from '../../services/reservationService';
import { rentalService } from '../../services/rentalService';
import { paymentService } from '../../services/paymentService';
import { staffService } from '../../services/staffService';
import { extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';
import EmptyState from '../../components/EmptyState';

export default function StaffCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      reservationService.listAllReservations(),
      rentalService.listAllRentals(),
      paymentService.listAllPayments().catch(() => []),
      staffService.listCustomers(),
    ])
      .then(([res, rnt, pay, profiles]) => {
        const map = new Map(profiles.map((profile) => [
          profile.customerId,
          {
            ...profile,
            bookingsCount: 0,
            activeRentals: 0,
            totalPaid: 0,
            lastPickup: null,
          },
        ]));
        const ensure = (id, name, email) => {
          if (!map.has(id)) {
            map.set(id, {
              customerId: id,
              fullName: name || `Customer #${id}`,
              email: email || '—',
              bookingsCount: 0,
              activeRentals: 0,
              totalPaid: 0,
              lastPickup: null,
            });
          }
          const entry = map.get(id);
          if (name) entry.fullName = name;
          if (email) entry.email = email;
          return entry;
        };

        res.forEach((r) => {
          const entry = ensure(r.customerId, r.customerName, r.customerEmail);
          entry.bookingsCount += 1;
          if (!entry.lastPickup || r.pickupDate > entry.lastPickup) {
            entry.lastPickup = r.pickupDate;
          }
        });

        rnt.forEach((rr) => {
          const entry = ensure(rr.customerId, rr.customerName, null);
          if (rr.status === 'ACTIVE') entry.activeRentals += 1;
        });

        pay.forEach((p) => {
          const entry = ensure(p.customerId, p.customerName, p.customerEmail);
          if (p.status === 'PAID') entry.totalPaid += Number(p.amount || 0);
        });

        setCustomers(Array.from(map.values()));
      })
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load customer activity')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading customer booking records…" />;

  const filtered = customers.filter((c) => {
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      c.fullName.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.driverLicenseNumber?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
            Client Service Directory
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">Customers</h1>
          <p className="text-sm text-zinc-400">
            View booking history, active handovers, and payment standing for rental clients
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customer…"
            className="w-full rounded-xl border border-white/10 bg-[#1D2025] pl-9 pr-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />

      {filtered.length === 0 ? (
        <EmptyState title="No customer activity yet" />
      ) : (
        <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#101114] text-[11px] font-bold uppercase tracking-wider text-zinc-400 border-b border-white/10">
              <tr>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Driving Licence</th>
                <th className="px-5 py-3.5">Reservations</th>
                <th className="px-5 py-3.5">Active Rentals</th>
                <th className="px-5 py-3.5">Latest Pickup</th>
                <th className="px-5 py-3.5">Total Settled</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filtered.map((c) => (
                <tr key={c.customerId} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-white">{c.fullName}</p>
                    <p className="text-xs text-zinc-400">{c.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs">
                    <p className="font-mono text-white">{c.driverLicenseNumber}</p>
                    <p className={c.licenseExpired ? 'text-rose-300 font-semibold' : 'text-zinc-500'}>
                      Exp: {formatDate(c.licenseExpiryDate)} {c.licenseExpired ? '(EXPIRED)' : ''}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-white">{c.bookingsCount}</td>
                  <td className="px-5 py-3.5 text-zinc-300">{c.activeRentals}</td>
                  <td className="px-5 py-3.5 text-xs text-zinc-400">
                    {c.lastPickup ? formatDate(c.lastPickup) : '—'}
                  </td>
                  <td className="px-5 py-3.5 font-bold text-[#00C853]">
                    {formatCurrency(c.totalPaid)}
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
