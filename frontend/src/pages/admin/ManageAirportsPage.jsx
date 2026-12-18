import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { adminApi } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageAirportsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ airport_name: '', iata_code: '', city: '', country: 'India', timezone: 'Asia/Kolkata', terminal_info: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    adminApi.getAirports().then((r) => setRows(r.data.data || [])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      if (editingId) {
        await adminApi.updateAirport(editingId, form);
        setMsg('Airport updated.');
      } else {
        await adminApi.createAirport(form);
        setMsg('Airport added.');
      }
      setEditingId(null);
      setForm({ airport_name: '', iata_code: '', city: '', country: 'India', timezone: 'Asia/Kolkata', terminal_info: '' });
      load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id) => {
    setMsg(''); setErr('');
    try {
      await adminApi.deleteAirport(id);
      setMsg('Airport deleted.');
      load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Cannot delete airport referenced by existing routes.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Manage Airports</h1>
        <p className="text-sm text-slate-500 mt-0.5">Add, edit, and remove domestic &amp; international airports.</p>
      </div>
      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">{msg}</div>}
      {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{err}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input required placeholder="Airport Name" value={form.airport_name} onChange={(e) => setForm({ ...form, airport_name: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input required maxLength={3} placeholder="IATA Code (e.g. HYD)" value={form.iata_code} onChange={(e) => setForm({ ...form, iata_code: e.target.value.toUpperCase() })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input required placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input placeholder="Terminals (e.g. T1 & T2)" value={form.terminal_info} onChange={(e) => setForm({ ...form, terminal_info: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <button type="submit" className="px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> {editingId ? 'Update Airport' : 'Add Airport'}
        </button>
      </form>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left uppercase text-slate-500">
                <th className="py-3 px-4">IATA</th>
                <th className="py-3 px-4">Airport Name</th>
                <th className="py-3 px-4">City / Country</th>
                <th className="py-3 px-4">Terminals</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((a) => (
                <tr key={a.airport_id}>
                  <td className="py-3 px-4 font-mono-code font-bold text-[#0B1F3A]">{a.iata_code}</td>
                  <td className="py-3 px-4 font-semibold">{a.airport_name}</td>
                  <td className="py-3 px-4">{a.city}, {a.country}</td>
                  <td className="py-3 px-4 text-slate-500">{a.terminal_info || 'Main Terminal'}</td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button onClick={() => { setEditingId(a.airport_id); setForm({ airport_name: a.airport_name, iata_code: a.iata_code, city: a.city, country: a.country, timezone: a.timezone, terminal_info: a.terminal_info || '' }); }} className="p-1.5 rounded-lg border border-slate-200 text-slate-600 cursor-pointer"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleDelete(a.airport_id)} className="p-1.5 rounded-lg border border-rose-200 text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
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
