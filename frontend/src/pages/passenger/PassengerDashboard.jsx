import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plane, Ticket, Bell, CreditCard, RotateCcw, ArrowRight } from 'lucide-react';
import { passengerApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export default function PassengerDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    passengerApi
      .getDashboard()
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading your passenger dashboard..." />;

  const stats = data?.stats || {};
  const recent = data?.recent_bookings || [];

  const cards = [
    { label: 'Total Bookings', value: stats.total_bookings || 0, icon: Plane, color: 'text-sky-600 bg-sky-50' },
    { label: 'Upcoming Trips', value: stats.upcoming_bookings || 0, icon: Ticket, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Cancelled', value: stats.cancelled_bookings || 0, icon: RotateCcw, color: 'text-rose-600 bg-rose-50' },
    { label: 'Total Spent', value: formatCurrency(stats.total_spent || 0), icon: CreditCard, color: 'text-amber-600 bg-amber-50' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">
            Welcome back, {user?.first_name || 'Traveler'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage your reservations, electronic tickets, and travel alerts.
          </p>
        </div>

        <Link
          to="/passenger/notifications"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Bell className="w-4 h-4 text-sky-600" />
          Notifications
          {data?.unread_notifications > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px]">
              {data.unread_notifications}
            </span>
          )}
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">{c.label}</p>
                <p className="text-2xl font-heading font-extrabold text-[#0B1F3A] mt-1">{c.value}</p>
              </div>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${c.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading text-lg font-bold text-[#0B1F3A]">Recent Bookings</h2>
          <Link to="/passenger/bookings" className="text-xs font-semibold text-sky-600 hover:underline inline-flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <EmptyState
            title="No bookings yet"
            description="Search available flights and reserve your seats in seconds."
            action={
              <Link to="/search" className="px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold">
                Search Flights
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">PNR</th>
                  <th className="py-2.5 pr-4">Flight &amp; Route</th>
                  <th className="py-2.5 pr-4">Departure</th>
                  <th className="py-2.5 pr-4">Seats</th>
                  <th className="py-2.5 pr-4">Amount</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((b) => (
                  <tr key={b.booking_id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-mono-code font-bold text-[#0B1F3A]">{b.pnr}</td>
                    <td className="py-3 pr-4">
                      <span className="font-semibold text-slate-800">{b.flight_number}</span>
                      <span className="block text-xs text-slate-500">{b.source_code} &rarr; {b.destination_code}</span>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">{formatDateTime(b.departure_time)}</td>
                    <td className="py-3 pr-4 font-mono-code text-xs">{b.seat_numbers || '—'}</td>
                    <td className="py-3 pr-4 font-semibold text-slate-800">{formatCurrency(b.total_amount)}</td>
                    <td className="py-3 pr-4"><StatusBadge status={b.booking_status} /></td>
                    <td className="py-3 text-right">
                      <Link
                        to={`/passenger/bookings/${b.booking_id}`}
                        className="text-xs font-semibold text-sky-600 hover:underline"
                      >
                        Manage / Ticket
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
