import { useState, useEffect } from 'react';
import { adminApi, flightApi } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageSeatsPage() {
  const [flights, setFlights] = useState([]);
  const [selectedFlightId, setSelectedFlightId] = useState('');
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    adminApi
      .getFlights({})
      .then((res) => {
        const list = res.data.data || [];
        setFlights(list);
        if (list.length) setSelectedFlightId(String(list[0].flight_id));
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedFlightId) return;
    flightApi
      .getSeatMap(selectedFlightId)
      .then((res) => setSeats(res.data.data.seats || []))
      .catch(() => {});
  }, [selectedFlightId]);

  const toggleBlock = async (seat) => {
    setMsg('');
    setErr('');
    const nextStatus = seat.status === 'blocked' ? 'available' : 'blocked';
    try {
      await adminApi.updateSeatInventory(seat.inventory_id, { status: nextStatus });
      setSeats((prev) => prev.map((s) => (s.inventory_id === seat.inventory_id ? { ...s, status: nextStatus } : s)));
      setMsg(`Seat ${seat.seat_number} updated to ${nextStatus}.`);
    } catch (error) {
      setErr(error.response?.data?.message || 'Unable to update seat.');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Seat Inventory Configuration</h1>
          <p className="text-sm text-slate-500 mt-0.5">Inspect per-flight seat inventory and block/unblock unreserved seats.</p>
        </div>
        <select
          value={selectedFlightId}
          onChange={(e) => setSelectedFlightId(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white min-w-[260px]"
        >
          {flights.map((f) => (
            <option key={f.flight_id} value={f.flight_id}>
              {f.flight_number} ({f.source_code} &rarr; {f.destination_code}) — {f.available_seats} avail
            </option>
          ))}
        </select>
      </div>

      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">{msg}</div>}
      {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{err}</div>}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left uppercase text-slate-500">
              <th className="py-3 px-4">Seat</th>
              <th className="py-3 px-4">Cabin</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Price</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {seats.map((s) => (
              <tr key={s.inventory_id}>
                <td className="py-2.5 px-4 font-mono-code font-bold text-[#0B1F3A]">{s.seat_number}</td>
                <td className="py-2.5 px-4 capitalize">{s.cabin_class}</td>
                <td className="py-2.5 px-4 capitalize">{s.seat_type}{s.is_exit_row ? ' (Exit)' : ''}</td>
                <td className="py-2.5 px-4 font-semibold">{formatCurrency(s.seat_price)}</td>
                <td className="py-2.5 px-4"><StatusBadge status={s.status === 'available' ? 'Confirmed' : s.status === 'reserved' ? 'Scheduled' : 'Cancelled'} /> <span className="ml-1 capitalize text-slate-500">{s.status}</span></td>
                <td className="py-2.5 px-4 text-right">
                  {s.status !== 'reserved' && (
                    <button
                      onClick={() => toggleBlock(s)}
                      className="px-3 py-1 rounded-lg border border-slate-300 hover:bg-slate-50 font-semibold cursor-pointer"
                    >
                      {s.status === 'blocked' ? 'Unblock' : 'Block Seat'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
