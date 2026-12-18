const STATUS_STYLES = {
  Scheduled: 'bg-sky-50 text-sky-700 border-sky-200',
  Boarding: 'bg-amber-50 text-amber-700 border-amber-200',
  Departed: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Landed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Delayed: 'bg-orange-50 text-orange-700 border-orange-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-slate-100 text-slate-700 border-slate-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Successful: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Failed: 'bg-rose-50 text-rose-700 border-rose-200',
  Refunded: 'bg-purple-50 text-purple-700 border-purple-200',
  Processed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  maintenance: 'bg-amber-50 text-amber-700 border-amber-200',
  retired: 'bg-slate-100 text-slate-600 border-slate-200'
};

export default function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {status}
    </span>
  );
}
