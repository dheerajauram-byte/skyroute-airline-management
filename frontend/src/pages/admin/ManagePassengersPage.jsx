import { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import { adminApi } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManagePassengersPage() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getPassengers(q);
      setRows(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async (userId, currentActive) => {
    await adminApi.togglePassengerStatus(userId, !currentActive);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Manage Passengers</h1>
        <p className="text-sm text-slate-500 mt-0.5">Registered passenger accounts, frequent flyer IDs, and booking activity.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, email, or phone..." className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left uppercase text-slate-500">
                <th className="py-3 px-4">Passenger</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">FFN</th>
                <th className="py-3 px-4">Bookings</th>
                <th className="py-3 px-4">Lifetime Spend</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((p) => (
                <tr key={p.passenger_id}>
                  <td className="py-3 px-4 font-semibold text-[#0B1F3A]">{p.first_name} {p.last_name} <span className="block text-slate-400 font-normal">{p.city || 'India'}</span></td>
                  <td className="py-3 px-4">{p.email} <span className="block text-slate-400">{p.phone}</span></td>
                  <td className="py-3 px-4 font-mono-code">{p.frequent_flyer_no || '—'}</td>
                  <td className="py-3 px-4 font-semibold">{p.total_bookings}</td>
                  <td className="py-3 px-4 font-semibold">{formatCurrency(p.lifetime_spend)}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full font-semibold ${p.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                      {p.is_active ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => toggleStatus(p.user_id, p.is_active)} className="px-3 py-1 rounded-lg border border-slate-300 font-semibold cursor-pointer">
                      {p.is_active ? 'Deactivate' : 'Activate'}
                    </button>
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
