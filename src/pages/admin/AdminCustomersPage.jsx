import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Ban, CheckCircle2, Edit3, Search, X } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { extractErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import AlertBanner from '../../components/AlertBanner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { inputClass } from '../../components/FormField';

const PAGE_SIZE = 10;

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState('ALL');
  const [sortBy, setSortBy] = useState('flagged');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Edit modal
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [savingEdit, setSavingEdit] = useState(false);

  // Suspend modal
  const [suspending, setSuspending] = useState(null);
  const [suspendReason, setSuspendReason] = useState('');
  const [savingSuspend, setSavingSuspend] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setCustomers(await adminService.listCustomers());
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load customers'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = customers.filter((c) => {
      if (filterMode === 'INVALID_EMAIL' && !c.emailFlaggedInvalid) return false;
      if (filterMode === 'EXPIRED_LICENSE' && !c.licenseExpired) return false;
      if (filterMode === 'SUSPENDED' && c.accountStatus !== 'SUSPENDED') return false;
      if (filterMode === 'ACTIVE' && c.accountStatus !== 'ACTIVE') return false;
      if (filterMode === 'INACTIVE' && c.active) return false;
      if (!q) return true;
      return (
        c.fullName?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.driverLicenseNumber?.toLowerCase().includes(q)
      );
    });
    list = [...list].sort((a, b) => {
      if (sortBy === 'name') return String(a.fullName).localeCompare(String(b.fullName));
      if (sortBy === 'expiry') return String(a.licenseExpiryDate).localeCompare(String(b.licenseExpiryDate));
      return (b.emailFlaggedInvalid ? 1 : 0) - (a.emailFlaggedInvalid ? 1 : 0);
    });
    return list;
  }, [customers, query, filterMode, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const openEdit = (c) => {
    const parts = (c.fullName || '').trim().split(/\s+/);
    setEditing(c);
    setEditForm({
      firstName: c.firstName || parts[0] || '',
      fatherName: c.fatherName || parts.slice(1).join(' ') || '',
      email: c.email || '',
      phone: c.phone || '',
      driverLicenseNumber: c.driverLicenseNumber || '',
      licenseExpiryDate: c.licenseExpiryDate || '',
      address: c.address || '',
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    setError('');
    setSuccess('');
    try {
      await adminService.updateCustomer(editing.customerId, editForm);
      setSuccess(`Updated ${editForm.firstName} ${editForm.fatherName} (${editForm.email}).`);
      setEditing(null);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update customer'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmSuspend = async (e) => {
    e.preventDefault();
    if (!suspending || !suspendReason.trim()) return;
    setSavingSuspend(true);
    setError('');
    setSuccess('');
    try {
      await adminService.suspendCustomer(suspending.customerId, suspendReason.trim());
      setSuccess(`${suspending.fullName} has been suspended.`);
      setSuspending(null);
      setSuspendReason('');
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to suspend customer'));
    } finally {
      setSavingSuspend(false);
    }
  };

  const handleReactivate = async (c) => {
    setError('');
    setSuccess('');
    try {
      await adminService.reactivateCustomer(c.customerId);
      setSuccess(`${c.fullName} has been reactivated.`);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to reactivate customer'));
    }
  };

  const toggleActive = async (c) => {
    setError('');
    setSuccess('');
    try {
      await adminService.updateUserStatus(c.userId, !c.active);
      setSuccess(`${c.fullName} is now ${!c.active ? 'active' : 'deactivated'}.`);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update active status'));
    }
  };

  if (loading) return <LoadingSpinner label="Loading customer accounts…" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#00C853]">
            Client Directory &amp; Compliance
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">Customer Accounts</h1>
          <p className="text-sm text-zinc-400">
            Review flagged legacy emails, expired driving licences, suspensions, and reactivations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-56">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              placeholder="Search name, email, licence…"
              className="w-full rounded-xl border border-white/10 bg-[#1D2025] pl-9 pr-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-[#00C853] focus:outline-none"
            />
          </div>
          <select
            value={filterMode}
            onChange={(e) => { setFilterMode(e.target.value); setPage(1); }}
            className="rounded-xl border border-white/10 bg-[#1D2025] px-3 py-2 text-xs text-white"
          >
            <option value="ALL">All Customers</option>
            <option value="INVALID_EMAIL">Invalid Email Flagged</option>
            <option value="EXPIRED_LICENSE">Expired Licence</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Deactivated</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#1D2025] px-3 py-2 text-xs text-white"
          >
            <option value="flagged">Sort: Flagged First</option>
            <option value="name">Sort: Name</option>
            <option value="expiry">Sort: Licence Expiry</option>
          </select>
        </div>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner variant="success" message={success} onDismiss={() => setSuccess('')} />

      {pageRows.length === 0 ? (
        <EmptyState title="No customers match this filter" />
      ) : (
        <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#101114] text-[11px] font-bold uppercase tracking-wider text-zinc-400 border-b border-white/10">
              <tr>
                <th className="px-5 py-3.5">Customer &amp; Compliance</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Driving Licence</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {pageRows.map((c) => (
                <tr key={c.customerId} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-white">{c.fullName}</p>
                    <p className="text-xs text-zinc-400">{c.email}</p>
                    {c.emailFlaggedInvalid && (
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-rose-500/15 border border-rose-500/35 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                        <AlertTriangle className="w-3 h-3" /> Invalid Email — Review Required
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-zinc-300">{c.phone}</td>
                  <td className="px-5 py-3.5 text-xs">
                    <p className="font-mono text-white">{c.driverLicenseNumber}</p>
                    <p className={c.licenseExpired ? 'text-rose-300 font-semibold' : 'text-zinc-500'}>
                      Exp: {formatDate(c.licenseExpiryDate)} {c.licenseExpired ? '(EXPIRED)' : ''}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={c.active ? (c.accountStatus || 'ACTIVE') : 'INACTIVE'} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white hover:border-[#00C853]/50"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      {c.accountStatus === 'SUSPENDED' ? (
                        <button
                          type="button"
                          onClick={() => handleReactivate(c)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#00C853]/40 bg-[#00C853]/10 px-2.5 py-1 text-[11px] font-bold text-[#00E676] hover:bg-[#00C853]/20"
                        >
                          <CheckCircle2 className="w-3 h-3" /> Reactivate
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => { setSuspending(c); setSuspendReason(''); }}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-500/20"
                        >
                          <Ban className="w-3 h-3" /> Suspend
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleActive(c)}
                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                          c.active
                            ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                            : 'border-[#00C853]/40 bg-[#00C853]/10 text-[#00E676]'
                        }`}
                      >
                        {c.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {totalPages > 1 && (
            <div className="px-5 py-3 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
              <span>Showing {pageRows.length} of {filtered.length} customer(s)</span>
              <div className="flex gap-2">
                <button disabled={currentPage <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-white/10 px-3 py-1 disabled:opacity-40">Prev</button>
                <span className="px-2 py-1 text-white">Page {currentPage}/{totalPages}</span>
                <button disabled={currentPage >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-white/10 px-3 py-1 disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Edit/Correct Customer Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#1D2025] border border-white/15 p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#00C853]">Authorized Correction</p>
                <h2 className="font-display text-lg font-bold text-white">Edit {editing.fullName}</h2>
              </div>
              <button onClick={() => setEditing(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveEdit} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-zinc-400 block mb-1">First Name</label>
                <input required maxLength={60} placeholder="e.g. Firstname" value={editForm.firstName} onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })} className={inputClass(false)} />
              </div>
              <div>
                <label className="text-zinc-400 block mb-1">Father's Name</label>
                <input required maxLength={60} placeholder="e.g. Fathername" value={editForm.fatherName} onChange={(e) => setEditForm({ ...editForm, fatherName: e.target.value })} className={inputClass(false)} />
              </div>
              <div className="sm:col-span-2">
                <label className="text-zinc-400 block mb-1">Email</label>
                <input type="email" required maxLength={150} placeholder="e.g. namefathername@meladrive.et" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} className={inputClass(false)} />
              </div>
              <div>
                <label className="text-zinc-400 block mb-1">Phone</label>
                <input required maxLength={25} placeholder="e.g. +2519XXXXXXXX" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} className={inputClass(false)} />
              </div>
              <div>
                <label className="text-zinc-400 block mb-1">Licence Number</label>
                <input required maxLength={50} placeholder="e.g. ETH-XXXXXX" value={editForm.driverLicenseNumber} onChange={(e) => setEditForm({ ...editForm, driverLicenseNumber: e.target.value })} className={inputClass(false)} />
              </div>
              <div>
                <label className="text-zinc-400 block mb-1">Licence Expiry</label>
                <input type="date" required placeholder="Select expiry date" value={editForm.licenseExpiryDate} onChange={(e) => setEditForm({ ...editForm, licenseExpiryDate: e.target.value })} className={inputClass(false)} />
              </div>
              <div>
                <label className="text-zinc-400 block mb-1">Address</label>
                <input required maxLength={255} placeholder="e.g. City, Subcity, Woreda" value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} className={inputClass(false)} />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-white/15 px-4 py-2 text-zinc-200">Cancel</button>
                <button type="submit" disabled={savingEdit} className="rounded-xl bg-[#00C853] px-5 py-2 font-bold text-[#101114] disabled:opacity-50">
                  {savingEdit ? 'Saving…' : 'Save & Clear Flag'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Suspend Modal */}
      {suspending && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#1D2025] border border-white/15 p-6 space-y-4">
            <div className="flex items-start justify-between">
              <h2 className="font-display text-lg font-bold text-white">Suspend {suspending.fullName}</h2>
              <button onClick={() => setSuspending(null)} className="text-zinc-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleConfirmSuspend} className="space-y-3 text-xs">
              <p className="text-zinc-400">
                Suspended customers cannot create new bookings, but retain login access to return vehicles and read notifications.
              </p>
              <textarea
                rows={3}
                required
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                placeholder="Enter suspension reason…"
                className={inputClass(false)}
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSuspending(null)} className="rounded-xl border border-white/15 px-4 py-2 text-zinc-200">Cancel</button>
                <button type="submit" disabled={savingSuspend} className="rounded-xl bg-rose-500 px-5 py-2 font-bold text-white disabled:opacity-50">
                  {savingSuspend ? 'Suspending…' : 'Confirm Suspension'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
