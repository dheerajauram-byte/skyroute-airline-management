import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { adminApi } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageAircraftPage() {
  const [rows, setRows] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ airline_id: '', registration_number: '', model: '', manufacturer: 'Airbus', economy_seats: 24, business_seats: 8, first_class_seats: 4 });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([adminApi.getAircraft(), adminApi.getAirlines()])
      .then(([ac, al]) => {
        setRows(ac.data.data || []);
        setAirlines(al.data.data || []);
      })
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      await adminApi.createAircraft(form);
      setMsg('Aircraft registered and physical seat map generated.');
      setForm({ airline_id: '', registration_number: '', model: '', manufacturer: 'Airbus', economy_seats: 24, business_seats: 8, first_class_seats: 4 });
      load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Unable to add aircraft.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Manage Aircraft Fleet</h1>
        <p className="text-sm text-slate-500 mt-0.5">Register aircraft with automatic cabin seat map generation.</p>
      </div>
      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">{msg}</div>}
      {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{err}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <select required value={form.airline_id} onChange={(e) => setForm({ ...form, airline_id: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="">Select Airline</option>
          {airlines.map((a) => <option key={a.airline_id} value={a.airline_id}>{a.airline_name}</option>)}
        </select>
        <input required placeholder="Reg No (e.g. VT-SR909)" value={form.registration_number} onChange={(e) => setForm({ ...form, registration_number: e.target.value.toUpperCase() })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input required placeholder="Model (e.g. Airbus A321neo)" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input required placeholder="Manufacturer" value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input type="number" min={0} required placeholder="Economy Seats" value={form.economy_seats} onChange={(e) => setForm({ ...form, economy_seats: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input type="number" min={0} required placeholder="Business Seats" value={form.business_seats} onChange={(e) => setForm({ ...form, business_seats: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input type="number" min={0} required placeholder="First Class Seats" value={form.first_class_seats} onChange={(e) => setForm({ ...form, first_class_seats: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <button type="submit" className="px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> Register Aircraft
        </button>
      </form>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left uppercase text-slate-500">
                <th className="py-3 px-4">Registration</th>
                <th className="py-3 px-4">Airline</th>
                <th className="py-3 px-4">Model</th>
                <th className="py-3 px-4">Capacity (E / B / F)</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((ac) => (
                <tr key={ac.aircraft_id}>
                  <td className="py-3 px-4 font-mono-code font-bold text-[#0B1F3A]">{ac.registration_number}</td>
                  <td className="py-3 px-4">{ac.airline_name}</td>
                  <td className="py-3 px-4">{ac.manufacturer} {ac.model}</td>
                  <td className="py-3 px-4 font-semibold">{ac.total_seats} ({ac.economy_seats} / {ac.business_seats} / {ac.first_class_seats})</td>
                  <td className="py-3 px-4"><StatusBadge status={ac.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
