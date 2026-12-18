import { useState, useEffect, useCallback } from 'react';
import { Plus, Search } from 'lucide-react';
import { adminApi } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

const FLIGHT_STATUSES = ['Scheduled', 'Boarding', 'Departed', 'Landed', 'Delayed', 'Cancelled'];

export default function ManageFlightsPage() {
  const [flights, setFlights] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [aircraft, setAircraft] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    flight_number: '',
    airline_id: '',
    aircraft_id: '',
    route_id: '',
    departure_time: '',
    arrival_time: '',
    base_fare: '4800',
    gate_number: 'A05',
    terminal: 'T1'
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [fRes, alRes, acRes, rRes] = await Promise.all([
        adminApi.getFlights({ q, status: statusFilter }),
        adminApi.getAirlines(),
        adminApi.getAircraft(),
        adminApi.getRoutes()
      ]);
      setFlights(fRes.data.data || []);
      setAirlines(alRes.data.data || []);
      setAircraft(acRes.data.data || []);
      setRoutes(rRes.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await adminApi.createFlight(form);
      setMsg('Flight scheduled and seat inventory generated in MySQL.');
      setShowForm(false);
      await loadData();
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to schedule flight.');
    }
  };

  const handleStatusChange = async (flightId, newStatus) => {
    setErr('');
    setMsg('');
    try {
      await adminApi.updateFlight(flightId, { status: newStatus });
      setMsg(`Flight #${flightId} status updated to ${newStatus}.`);
      await loadData();
    } catch (error) {
      setErr(error.response?.data?.message || 'Unable to update flight.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Manage Flights</h1>
          <p className="text-sm text-slate-500 mt-0.5">Schedule flights, prevent conflicting timings, and update flight statuses.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Schedule New Flight
        </button>
      </div>

      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">{msg}</div>}
      {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{err}</div>}

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Flight Number *</label>
            <input required placeholder="SR404" value={form.flight_number} onChange={(e) => setForm({ ...form, flight_number: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Airline *</label>
            <select required value={form.airline_id} onChange={(e) => setForm({ ...form, airline_id: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              <option value="">Select Airline</option>
              {airlines.map((a) => <option key={a.airline_id} value={a.airline_id}>{a.airline_name} ({a.iata_code})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Aircraft *</label>
            <select required value={form.aircraft_id} onChange={(e) => setForm({ ...form, aircraft_id: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              <option value="">Select Aircraft</option>
              {aircraft.map((a) => <option key={a.aircraft_id} value={a.aircraft_id}>{a.registration_number} - {a.model} ({a.total_seats} seats)</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Route *</label>
            <select required value={form.route_id} onChange={(e) => setForm({ ...form, route_id: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              <option value="">Select Route</option>
              {routes.filter((r) => r.is_available).map((r) => <option key={r.route_id} value={r.route_id}>{r.source_code} &rarr; {r.destination_code} ({r.distance_km} km)</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Departure Date &amp; Time *</label>
            <input type="datetime-local" required value={form.departure_time} onChange={(e) => setForm({ ...form, departure_time: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Arrival Date &amp; Time *</label>
            <input type="datetime-local" required value={form.arrival_time} onChange={(e) => setForm({ ...form, arrival_time: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Base Fare (INR) *</label>
            <input type="number" min={500} required value={form.base_fare} onChange={(e) => setForm({ ...form, base_fare: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Terminal</label>
            <input value={form.terminal} onChange={(e) => setForm({ ...form, terminal: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Gate</label>
            <input value={form.gate_number} onChange={(e) => setForm({ ...form, gate_number: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold cursor-pointer">Save Flight</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search flight number, airline, or IATA..." className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="">All Statuses</option>
          {FLIGHT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left uppercase text-slate-500">
                <th className="py-3 px-4">Flight</th>
                <th className="py-3 px-4">Route</th>
                <th className="py-3 px-4">Schedule</th>
                <th className="py-3 px-4">Fare</th>
                <th className="py-3 px-4">Seats Avail</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {flights.map((f) => (
                <tr key={f.flight_id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <span className="font-mono-code font-bold text-[#0B1F3A]">{f.flight_number}</span>
                    <span className="block text-slate-500">{f.airline_name}</span>
                  </td>
                  <td className="py-3 px-4 font-semibold">{f.source_code} &rarr; {f.destination_code}</td>
                  <td className="py-3 px-4 text-slate-600">{formatDateTime(f.departure_time)}</td>
                  <td className="py-3 px-4 font-semibold">{formatCurrency(f.base_fare)}</td>
                  <td className="py-3 px-4">{f.available_seats} / {f.total_inventory_seats}</td>
                  <td className="py-3 px-4"><StatusBadge status={f.flight_status} /></td>
                  <td className="py-3 px-4 text-right">
                    <select
                      value={f.flight_status}
                      onChange={(e) => handleStatusChange(f.flight_id, e.target.value)}
                      className="px-2 py-1 rounded-lg border border-slate-300 bg-white text-xs"
                    >
                      {FLIGHT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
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
