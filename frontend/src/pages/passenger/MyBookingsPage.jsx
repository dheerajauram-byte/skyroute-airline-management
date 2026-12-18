import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { bookingApi } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingApi
      .getMyBookings()
      .then((res) => setBookings(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = bookings.filter((b) => {
    const matchesQ =
      !query ||
      b.pnr.toLowerCase().includes(query.toLowerCase()) ||
      b.flight_number.toLowerCase().includes(query.toLowerCase()) ||
      b.destination_city.toLowerCase().includes(query.toLowerCase());
    const matchesS = !statusFilter || b.booking_status === statusFilter;
    return matchesQ && matchesS;
  });

  if (loading) return <LoadingSpinner label="Loading your bookings..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">My Bookings</h1>
          <p className="text-sm text-slate-500 mt-0.5">View reservations, complete pending payments, or download e-tickets.</p>
        </div>
        <Link to="/search" className="px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold">
          Book New Flight
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by PNR, flight number, or city..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="">All Statuses</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No matching bookings" description="Try another PNR or book your next flight." />
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <div key={b.booking_id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-code text-sm font-extrabold text-[#0B1F3A] bg-slate-100 px-2.5 py-0.5 rounded">
                    {b.pnr}
                  </span>
                  <span className="font-semibold text-slate-800">{b.airline_name} &bull; {b.flight_number}</span>
                  <StatusBadge status={b.booking_status} />
                  <StatusBadge status={b.payment_status} />
                </div>
                <p className="text-sm font-medium text-slate-700">
                  {b.source_city} ({b.source_code}) &rarr; {b.destination_city} ({b.destination_code})
                </p>
                <p className="text-xs text-slate-500">
                  Departure: {formatDateTime(b.departure_time)} &bull; Seats: <span className="font-mono-code font-semibold">{b.seat_numbers || '—'}</span>
                </p>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                <span className="text-lg font-heading font-extrabold text-[#0B1F3A]">
                  {formatCurrency(b.total_amount)}
                </span>
                <div className="flex items-center gap-2">
                  {b.booking_status === 'Pending' && b.payment_status !== 'Successful' && (
                    <Link
                      to={`/passenger/payment/${b.booking_id}`}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 text-[#0B1F3A] text-xs font-bold"
                    >
                      Pay Now
                    </Link>
                  )}
                  <Link
                    to={`/passenger/bookings/${b.booking_id}`}
                    className="px-3.5 py-1.5 rounded-lg bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-[#132F54]"
                  >
                    Details &amp; Ticket
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
