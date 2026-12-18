import { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManagePaymentsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getPayments().then((r) => setRows(r.data.data || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Simulated Payment Ledger</h1>
        <p className="text-sm text-slate-500 mt-0.5">All simulated payment transactions and status transitions.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left uppercase text-slate-500">
              <th className="py-3 px-4">Ref</th>
              <th className="py-3 px-4">Passenger / PNR</th>
              <th className="py-3 px-4">Method</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Amount</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((p) => (
              <tr key={p.payment_id}>
                <td className="py-3 px-4 font-mono-code font-bold text-[#0B1F3A]">{p.transaction_ref}</td>
                <td className="py-3 px-4">{p.passenger_name} <span className="block font-mono-code text-slate-400">PNR: {p.pnr} ({p.flight_number})</span></td>
                <td className="py-3 px-4">{p.payment_method} <span className="block text-slate-400">{p.masked_account_info}</span></td>
                <td className="py-3 px-4">{formatDateTime(p.payment_date)}</td>
                <td className="py-3 px-4 font-semibold">{formatCurrency(p.amount)}</td>
                <td className="py-3 px-4"><StatusBadge status={p.payment_status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
