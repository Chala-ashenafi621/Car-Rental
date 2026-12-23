import { useEffect, useState } from 'react';
import { Bell, History, RefreshCw, ShieldAlert } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { adminService } from '../../services/adminService';
import { extractErrorMessage } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import AlertBanner from '../../components/AlertBanner';

export default function AdminNotificationsPage() {
  const [tab, setTab] = useState('notifications');
  const [notifications, setNotifications] = useState([]);
  const [suspensions, setSuspensions] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [retryingId, setRetryingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [notifs, susps, audits] = await Promise.all([
        notificationService.listAll({ status: statusFilter, limit: 150 }).catch(() => []),
        adminService.getSuspensions().catch(() => []),
        adminService.getAuditLogs({ limit: 150 }).catch(() => []),
      ]);
      setNotifications(notifs);
      setSuspensions(susps);
      setAuditLogs(audits);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load compliance records'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter]);

  const handleRetryEmail = async (id) => {
    setRetryingId(id);
    setError('');
    setNotice('');
    try {
      const res = await notificationService.retryEmail(id);
      setNotice(`Retry attempted for notification #${id}: status is now ${res.status}${res.errorMessage ? ` (${res.errorMessage})` : ''}.`);
      await load();
    } catch (err) {
      setError(extractErrorMessage(err, 'Email retry failed'));
    } finally {
      setRetryingId(null);
    }
  };

  if (loading) return <LoadingSpinner label="Loading notifications & audit logs…" />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00C853]">Operations &amp; Audit</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white flex items-center gap-2">
            <Bell className="w-6 h-6 text-[#00C853]" /> Notifications, Suspensions &amp; Audit Trail
          </h1>
          <p className="text-sm text-[#A6A6A6]">
            Real delivery tracking (never fakes email delivery when SMTP is unconfigured), suspension history, and compliance audit events.
          </p>
        </div>
        <button
          onClick={load}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#1D2025] px-4 py-2 text-xs font-semibold text-white hover:border-[#00C853]/50"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />
      <AlertBanner variant="success" message={notice} onDismiss={() => setNotice('')} />

      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {[
          { key: 'notifications', label: `Notifications (${notifications.length})`, icon: Bell },
          { key: 'suspensions', label: `Suspensions (${suspensions.length})`, icon: ShieldAlert },
          { key: 'audit', label: `Audit Logs (${auditLogs.length})`, icon: History },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === t.key
                ? 'bg-[#00C853] text-[#101114]'
                : 'bg-[#1D2025] text-zinc-300 border border-white/10 hover:text-white'
            }`}
          >
            <t.icon className="w-3.5 h-3.5" /> {t.label}
          </button>
        ))}

        {tab === 'notifications' && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="ml-auto rounded-xl border border-white/10 bg-[#1D2025] px-3 py-1.5 text-xs text-white"
          >
            <option value="">All Statuses</option>
            <option value="SENT">SENT</option>
            <option value="FAILED">FAILED</option>
            <option value="PENDING">PENDING</option>
            <option value="READ">READ</option>
          </select>
        )}
      </div>

      {tab === 'notifications' && (
        notifications.length === 0 ? (
          <EmptyState title="No notifications logged yet" />
        ) : (
          <div className="space-y-2.5">
            {notifications.map((n) => (
              <div key={n.id} className="rounded-2xl bg-[#1D2025] border border-white/10 p-4 flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-white">{n.title}</p>
                    <span className="text-[10px] font-mono text-[#A6A6A6]">{n.channel}</span>
                    <StatusBadge status={n.status} />
                  </div>
                  <p className="text-xs text-zinc-300 mt-1">{n.message}</p>
                  <p className="text-[11px] text-[#A6A6A6] mt-1">
                    Recipient: {n.userEmail} · Created: {formatDateTime(n.createdAt)}
                    {n.sentAt ? ` · Sent: ${formatDateTime(n.sentAt)}` : ''}
                  </p>
                  {n.errorMessage && (
                    <p className="text-[11px] text-rose-300 mt-1">Error: {n.errorMessage}</p>
                  )}
                </div>
                {n.channel === 'EMAIL' && n.status === 'FAILED' && (
                  <button
                    type="button"
                    disabled={retryingId === n.id}
                    onClick={() => handleRetryEmail(n.id)}
                    className="rounded-xl border border-[#00C853]/40 bg-[#00C853]/10 px-3 py-1.5 text-xs font-bold text-[#00E676] hover:bg-[#00C853]/20 disabled:opacity-50"
                  >
                    {retryingId === n.id ? 'Retrying…' : 'Retry Email'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'suspensions' && (
        suspensions.length === 0 ? (
          <EmptyState title="No suspension records" />
        ) : (
          <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#101114] text-[#A6A6A6] uppercase border-b border-white/10">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Suspended</th>
                  <th className="px-4 py-3">Reactivated</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {suspensions.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-semibold text-white">{s.customerName || `Customer #${s.customerId}`}</td>
                    <td className="px-4 py-3 text-zinc-300">{s.reason}</td>
                    <td className="px-4 py-3 text-[#A6A6A6]">{formatDateTime(s.suspendedAt)}</td>
                    <td className="px-4 py-3 text-[#A6A6A6]">{s.reactivatedAt ? formatDateTime(s.reactivatedAt) : '—'}</td>
                    <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {tab === 'audit' && (
        auditLogs.length === 0 ? (
          <EmptyState title="No audit logs yet" />
        ) : (
          <div className="rounded-2xl bg-[#1D2025] border border-white/10 overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#101114] text-[#A6A6A6] uppercase border-b border-white/10">
                <tr>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Entity</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {auditLogs.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3 text-[#A6A6A6] whitespace-nowrap">{formatDateTime(a.createdAt)}</td>
                    <td className="px-4 py-3 font-mono font-bold text-[#00E676]">{a.action}</td>
                    <td className="px-4 py-3 text-zinc-300">{a.actorName || a.actorEmail || 'System'}</td>
                    <td className="px-4 py-3 text-zinc-400">{a.entityType} {a.entityId ? `#${a.entityId}` : ''}</td>
                    <td className="px-4 py-3 text-zinc-300">{a.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
}
