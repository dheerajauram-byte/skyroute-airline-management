import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageRoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [airports, setAirports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ source_airport_id: '', destination_airport_id: '', distance_km: 1200, estimated_duration_mins: 120 });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([adminApi.getRoutes(), adminApi.getAirports()])
      .then(([r, a]) => {
        setRoutes(r.data.data || []);
        setAirports(a.data.data || []);
      })
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      await adminApi.createRoute(form);
      setMsg('Route created.');
      load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Unable to create route.');
    }
  };

  const handleDelete = async (id) => {
    setMsg(''); setErr('');
    try {
      await adminApi.deleteRoute(id);
      setMsg('Route deleted.');
      load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Cannot delete route used by flights.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Manage Routes</h1>
        <p className="text-sm text-slate-500 mt-0.5">Define city-pair corridors with distance and estimated duration.</p>
      </div>
      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">{msg}</div>}
      {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{err}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-5 gap-3">
        <select required value={form.source_airport_id} onChange={(e) => setForm({ ...form, source_airport_id: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="">Origin Airport</option>
          {airports.map((a) => <option key={a.airport_id} value={a.airport_id}>{a.city} ({a.iata_code})</option>)}
        </select>
        <select required value={form.destination_airport_id} onChange={(e) => setForm({ ...form, destination_airport_id: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="">Destination Airport</option>
          {airports.map((a) => <option key={a.airport_id} value={a.airport_id}>{a.city} ({a.iata_code})</option>)}
        </select>
        <input type="number" min={50} required placeholder="Distance (km)" value={form.distance_km} onChange={(e) => setForm({ ...form, distance_km: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input type="number" min={20} required placeholder="Est Mins" value={form.estimated_duration_mins} onChange={(e) => setForm({ ...form, estimated_duration_mins: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <button type="submit" className="px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> Add Route
        </button>
      </form>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left uppercase text-slate-500">
                <th className="py-3 px-4">Corridor</th>
                <th className="py-3 px-4">Origin &rarr; Destination</th>
                <th className="py-3 px-4">Distance</th>
                <th className="py-3 px-4">Est Duration</th>
                <th className="py-3 px-4">Flights</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {routes.map((r) => (
                <tr key={r.route_id}>
                  <td className="py-3 px-4 font-mono-code font-bold text-[#0B1F3A]">{r.source_code} &rarr; {r.destination_code}</td>
                  <td className="py-3 px-4">{r.source_city} &rarr; {r.destination_city}</td>
                  <td className="py-3 px-4">{r.distance_km} km</td>
                  <td className="py-3 px-4">{r.estimated_duration_mins} mins</td>
                  <td className="py-3 px-4">{r.flights_count}</td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => handleDelete(r.route_id)} className="p-1.5 rounded-lg border border-rose-200 text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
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
