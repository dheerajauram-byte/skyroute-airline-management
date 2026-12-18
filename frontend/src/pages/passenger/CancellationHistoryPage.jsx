import { useState, useEffect } from 'react';
import { passengerApi } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export default function CancellationHistoryPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    passengerApi
      .getCancellations()
      .then((res) => setRows(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading cancellations and refunds..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Cancellation &amp; Refund History</h1>
        <p className="text-sm text-slate-500 mt-0.5">Historical record of cancelled reservations and calculated refunds.</p>
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No cancellations recorded" description="You have not cancelled any reservations." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500">
                <th className="py-3 px-4">PNR / Flight</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Cancelled On</th>
                <th className="py-3 px-4">Fee</th>
                <th className="py-3 px-4">Refund</th>
                <th className="py-3 px-4">Refund Ref</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((c) => (
                <tr key={c.cancellation_id}>
                  <td className="py-3 px-4">
                    <span className="font-mono-code font-bold text-[#0B1F3A]">{c.pnr}</span>
                    <span className="block text-xs text-slate-500">{c.flight_number} ({c.source_code} &rarr; {c.destination_code})</span>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 max-w-xs">{c.cancellation_reason}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{formatDateTime(c.cancellation_date)}</td>
                  <td className="py-3 px-4 text-xs font-semibold text-rose-700">{formatCurrency(c.cancellation_fee)}</td>
                  <td className="py-3 px-4 text-xs font-bold text-emerald-700">{formatCurrency(c.refund_amount || 0)}</td>
                  <td className="py-3 px-4 font-mono-code text-xs">{c.refund_transaction_ref || '—'}</td>
                  <td className="py-3 px-4"><StatusBadge status={c.refund_status || c.cancellation_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
