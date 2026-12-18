import { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageCancellationsPage() {
  const [data, setData] = useState({ cancellations: [], policies: [] });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    adminApi.getCancellations().then((r) => setData(r.data.data || { cancellations: [], policies: [] })).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const savePolicy = async (pol) => {
    await adminApi.updateCancellationPolicy(pol.policy_id, pol);
    setMsg(`Policy "${pol.policy_name}" updated in MySQL.`);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Cancellations, Refunds &amp; Policy</h1>
        <p className="text-sm text-slate-500 mt-0.5">Configure refund policy rules and inspect historical cancellation/refund records.</p>
      </div>
      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">{msg}</div>}

      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
        <h2 className="font-heading text-base font-bold text-[#0B1F3A]">Configurable Cancellation Policy Tiers</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.policies.map((pol) => (
            <div key={pol.policy_id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between font-bold text-[#0B1F3A]">
                <span>{pol.policy_name}</span>
                <span>&ge; {pol.min_hours_before_departure}h prior</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500">Refund %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    defaultValue={pol.refund_percentage}
                    onBlur={(e) => savePolicy({ ...pol, refund_percentage: Number(e.target.value) })}
                    className="w-full px-2 py-1 rounded border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500">Flat Fee (INR)</label>
                  <input
                    type="number"
                    min={0}
                    defaultValue={pol.flat_cancellation_fee}
                    onBlur={(e) => savePolicy({ ...pol, flat_cancellation_fee: Number(e.target.value) })}
                    className="w-full px-2 py-1 rounded border border-slate-300 bg-white"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left uppercase text-slate-500">
              <th className="py-3 px-4">PNR / Passenger</th>
              <th className="py-3 px-4">Reason</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Fee</th>
              <th className="py-3 px-4">Refund</th>
              <th className="py-3 px-4">Refund Ref</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.cancellations.map((c) => (
              <tr key={c.cancellation_id}>
                <td className="py-3 px-4"><span className="font-mono-code font-bold">{c.pnr}</span> <span className="block text-slate-500">{c.passenger_name} ({c.flight_number})</span></td>
                <td className="py-3 px-4 max-w-xs">{c.cancellation_reason}</td>
                <td className="py-3 px-4">{formatDateTime(c.cancellation_date)}</td>
                <td className="py-3 px-4 text-rose-700 font-semibold">{formatCurrency(c.cancellation_fee)}</td>
                <td className="py-3 px-4 text-emerald-700 font-bold">{formatCurrency(c.refund_amount || 0)}</td>
                <td className="py-3 px-4 font-mono-code">{c.refund_transaction_ref || '—'}</td>
                <td className="py-3 px-4"><StatusBadge status={c.refund_status || c.cancellation_status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
