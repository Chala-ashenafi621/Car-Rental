const STYLES = {
  AVAILABLE: 'bg-[#00C853]/15 text-[#00E676] ring-[#00C853]/35',
  APPROVED: 'bg-sky-500/15 text-sky-300 ring-sky-500/35',
  CONFIRMED: 'bg-sky-500/15 text-sky-300 ring-sky-500/35',
  ACTIVE: 'bg-indigo-500/15 text-indigo-300 ring-indigo-500/35',
  SUSPENDED: 'bg-rose-500/20 text-rose-300 ring-rose-500/45',
  RETURN_REQUESTED: 'bg-amber-500/15 text-amber-300 ring-amber-500/35',
  UNDER_INSPECTION: 'bg-sky-500/15 text-sky-300 ring-sky-500/35',
  RETURNED: 'bg-[#00C853]/15 text-[#00E676] ring-[#00C853]/35',
  SENT: 'bg-[#00C853]/15 text-[#00E676] ring-[#00C853]/35',
  READ: 'bg-zinc-500/15 text-zinc-300 ring-zinc-500/30',
  RESERVED: 'bg-indigo-500/15 text-indigo-300 ring-indigo-500/35',
  RENTED: 'bg-sky-500/15 text-sky-300 ring-sky-500/35',
  COMPLETED: 'bg-[#00C853]/15 text-[#00E676] ring-[#00C853]/35',
  PAID: 'bg-[#00C853]/15 text-[#00E676] ring-[#00C853]/35',
  PENDING: 'bg-amber-500/15 text-amber-300 ring-amber-500/35',
  PENDING_APPROVAL: 'bg-amber-500/15 text-amber-300 ring-amber-500/35',
  REPORTED: 'bg-amber-500/15 text-amber-300 ring-amber-500/35',
  IN_PROGRESS: 'bg-sky-500/15 text-sky-300 ring-sky-500/35',
  MAINTENANCE: 'bg-orange-500/15 text-orange-300 ring-orange-500/35',
  OVERDUE: 'bg-rose-500/15 text-rose-300 ring-rose-500/35',
  REJECTED: 'bg-rose-500/15 text-rose-300 ring-rose-500/35',
  FAILED: 'bg-rose-500/15 text-rose-300 ring-rose-500/35',
  REFUNDED: 'bg-purple-500/15 text-purple-300 ring-purple-500/35',
  CANCELLED: 'bg-zinc-500/15 text-[#A6A6A6] ring-zinc-500/30',
  RETIRED: 'bg-zinc-500/15 text-[#A6A6A6] ring-zinc-500/30',
  INACTIVE: 'bg-rose-500/15 text-rose-300 ring-rose-500/35',
};

const LABELS = {
  APPROVED: 'CONFIRMED',
  RETIRED: 'INACTIVE',
  MAINTENANCE: 'UNDER MAINTENANCE',
  PENDING_APPROVAL: 'PENDING APPROVAL',
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toUpperCase();
  const cls = STYLES[key] || 'bg-zinc-500/15 text-zinc-300 ring-zinc-500/30';
  const label = (LABELS[key] || key).replaceAll('_', ' ') || 'UNKNOWN';

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ring-1 ring-inset whitespace-nowrap ${cls}`}
    >
      {label}
    </span>
  );
}
