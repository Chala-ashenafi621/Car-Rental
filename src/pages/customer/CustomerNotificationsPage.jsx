import { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Mail, ShieldAlert } from 'lucide-react';
import { notificationService } from '../../services/notificationService';
import { extractErrorMessage } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import AlertBanner from '../../components/AlertBanner';

export default function CustomerNotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = () => {
    setLoading(true);
    notificationService
      .listMy(100)
      .then(setItems)
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load notifications')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleMarkRead = async (id) => {
    setBusyId(id);
    setError('');
    try {
      await notificationService.markRead(id);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, status: 'READ' } : n)));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update notification'));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <LoadingSpinner label="Loading notification inbox…" />;

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00C853]">Real-Time Inbox</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-white flex items-center gap-2">
          <Bell className="w-6 h-6 text-[#00C853]" /> Notifications &amp; Return Reminders
        </h1>
        <p className="text-sm text-[#A6A6A6]">
          Database-tracked alerts for upcoming returns, overdue warnings, suspension notices, and return verification updates.
        </p>
      </div>

      <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />

      {items.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          description="Return reminders, overdue alerts, and return approval updates will appear here automatically."
        />
      ) : (
        <div className="space-y-3">
          {items.map((n) => {
            const Icon = n.channel === 'EMAIL' ? Mail : n.notificationType?.includes('SUSP') || n.notificationType?.includes('OVERDUE') ? ShieldAlert : Bell;
            return (
              <div
                key={n.id}
                className={`rounded-2xl border p-5 flex items-start gap-4 ${
                  n.status === 'READ'
                    ? 'bg-[#1D2025]/60 border-white/5'
                    : 'bg-[#1D2025] border-[#00C853]/25'
                }`}
              >
                <div className="h-10 w-10 rounded-xl bg-[#00C853]/15 border border-[#00C853]/30 flex items-center justify-center text-[#00C853] shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-white">{n.title}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono uppercase text-[#A6A6A6]">{n.channel}</span>
                      <StatusBadge status={n.status} />
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-300 leading-relaxed">{n.message}</p>
                  {n.errorMessage && (
                    <p className="mt-1 text-[11px] text-rose-300">Delivery note: {n.errorMessage}</p>
                  )}
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A6A6A6]">
                    <span>Created: {formatDateTime(n.createdAt)}{n.sentAt ? ` · Sent: ${formatDateTime(n.sentAt)}` : ''}</span>
                    {n.channel === 'IN_APP' && n.status !== 'READ' && (
                      <button
                        type="button"
                        disabled={busyId === n.id}
                        onClick={() => handleMarkRead(n.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#00C853]/15 border border-[#00C853]/35 px-3 py-1 text-[11px] font-bold text-[#00E676] hover:bg-[#00C853]/25 disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Mark Read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
