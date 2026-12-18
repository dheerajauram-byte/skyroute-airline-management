import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { adminApi } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageAirlinesPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ airline_name: '', iata_code: '', icao_code: '', country: 'India', contact_email: '', contact_phone: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = () => {
    setLoading(true);
    adminApi.getAirlines().then((r) => setRows(r.data.data || [])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      if (editingId) {
        await adminApi.updateAirline(editingId, form);
        setMsg('Airline updated.');
      } else {
        await adminApi.createAirline(form);
        setMsg('Airline added.');
      }
      setEditingId(null);
      setForm({ airline_name: '', iata_code: '', icao_code: '', country: 'India', contact_email: '', contact_phone: '' });
      load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Operation failed.');
    }
  };

  const handleEdit = (a) => {
    setEditingId(a.airline_id);
    setForm({ airline_name: a.airline_name, iata_code: a.iata_code, icao_code: a.icao_code, country: a.country, contact_email: a.contact_email || '', contact_phone: a.contact_phone || '' });
  };

  const handleDelete = async (id) => {
    setErr(''); setMsg('');
    try {
      await adminApi.deleteAirline(id);
      setMsg('Airline deleted.');
      load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Cannot delete airline with existing aircraft or flights.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Manage Airlines</h1>
        <p className="text-sm text-slate-500 mt-0.5">Add, edit, or manage carrier partners in MySQL.</p>
      </div>
      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">{msg}</div>}
      {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{err}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input required placeholder="Airline Name" value={form.airline_name} onChange={(e) => setForm({ ...form, airline_name: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input required maxLength={2} placeholder="IATA (e.g. SR)" value={form.iata_code} onChange={(e) => setForm({ ...form, iata_code: e.target.value.toUpperCase() })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input required maxLength={3} placeholder="ICAO (e.g. SRT)" value={form.icao_code} onChange={(e) => setForm({ ...form, icao_code: e.target.value.toUpperCase() })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input required placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input placeholder="Support Email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <button type="submit" className="px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> {editingId ? 'Update Airline' : 'Add Airline'}
        </button>
      </form>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left uppercase text-slate-500">
                <th className="py-3 px-4">Airline</th>
                <th className="py-3 px-4">Codes</th>
                <th className="py-3 px-4">Country</th>
                <th className="py-3 px-4">Fleet / Flights</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((a) => (
                <tr key={a.airline_id}>
                  <td className="py-3 px-4 font-semibold text-[#0B1F3A]">{a.airline_name}</td>
                  <td className="py-3 px-4 font-mono-code">{a.iata_code} / {a.icao_code}</td>
                  <td className="py-3 px-4">{a.country}</td>
                  <td className="py-3 px-4">{a.fleet_count} aircraft &bull; {a.flights_count} flights</td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button onClick={() => handleEdit(a)} className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleDelete(a.airline_id)} className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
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
