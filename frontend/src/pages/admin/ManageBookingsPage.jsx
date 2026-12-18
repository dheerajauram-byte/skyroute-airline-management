import { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import { adminApi, bookingApi } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getBookings({ q, status: statusFilter });
      setBookings(res.data.data || []);
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const changeStatus = async (id, booking_status) => {
    setMsg('');
    setErr('');
    try {
      await adminApi.updateBookingStatus(id, booking_status);
      setMsg(`Booking #${id} updated to ${booking_status}.`);
      await load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Update failed.');
    }
  };

  const adminCancel = async (id) => {
    setMsg('');
    setErr('');
    try {
      await bookingApi.cancel(id, 'Administrative cancellation');
      setMsg(`Booking #${id} cancelled and seats released.`);
      await load();
    } catch (error) {
      setErr(error.response?.data?.message || 'Cancellation failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Manage Reservations</h1>
        <p className="text-sm text-slate-500 mt-0.5">Search reservations by PNR, passenger, email, or flight number.</p>
      </div>

      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">{msg}</div>}
      {err && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">{err}</div>}

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search PNR, passenger, or flight..." className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="">All Statuses</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left uppercase text-slate-500">
                <th className="py-3 px-4">PNR</th>
                <th className="py-3 px-4">Passenger</th>
                <th className="py-3 px-4">Flight</th>
                <th className="py-3 px-4">Seats</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.booking_id}>
                  <td className="py-3 px-4 font-mono-code font-bold text-[#0B1F3A]">{b.pnr}</td>
                  <td className="py-3 px-4">
                    <span className="font-semibold">{b.account_holder_name}</span>
                    <span className="block text-slate-400">{b.account_email}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold">{b.flight_number} ({b.source_code}-{b.destination_code})</span>
                    <span className="block text-slate-400">{formatDateTime(b.departure_time)}</span>
                  </td>
                  <td className="py-3 px-4 font-mono-code">{b.seat_numbers || '—'}</td>
                  <td className="py-3 px-4 font-semibold">{formatCurrency(b.total_amount)}</td>
                  <td className="py-3 px-4 space-y-1">
                    <div><StatusBadge status={b.booking_status} /></div>
                    <div><StatusBadge status={b.payment_status} /></div>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    {b.booking_status !== 'Cancelled' && (
                      <>
                        <select
                          value={b.booking_status}
                          onChange={(e) => changeStatus(b.booking_id, e.target.value)}
                          className="px-2 py-1 rounded border border-slate-300 bg-white"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Completed">Completed</option>
                        </select>
                        <button
                          onClick={() => adminCancel(b.booking_id)}
                          className="px-2.5 py-1 rounded bg-rose-50 text-rose-700 border border-rose-200 font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    )}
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
