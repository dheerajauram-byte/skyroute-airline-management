import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, ArrowRight } from 'lucide-react';
import { bookingApi } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export default function MyTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingApi
      .getMyBookings()
      .then((res) => {
        const confirmed = (res.data.data || []).filter((b) =>
          ['Confirmed', 'Completed'].includes(b.booking_status)
        );
        setTickets(confirmed);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading electronic tickets..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">My Electronic Tickets</h1>
        <p className="text-sm text-slate-500 mt-0.5">Open any confirmed boarding pass to view QR verification, print, or download as PDF.</p>
      </div>

      {tickets.length === 0 ? (
        <EmptyState
          title="No issued tickets yet"
          description="Complete payment on a reservation to generate your electronic boarding ticket."
          action={<Link to="/search" className="px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold">Find Flights</Link>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tickets.map((t) => (
            <div key={t.booking_id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 font-mono-code font-bold text-sm text-[#0B1F3A]">
                    <Ticket className="w-4 h-4 text-sky-600" /> PNR: {t.pnr}
                  </span>
                  <StatusBadge status={t.booking_status} />
                </div>
                <p className="text-lg font-heading font-extrabold text-[#0B1F3A]">
                  {t.source_code} &rarr; {t.destination_code}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">{t.airline_name} &bull; {t.flight_number} &bull; {t.cabin_class}</p>
                <p className="text-xs text-slate-500 mt-2">
                  Departure: {formatDateTime(t.departure_time)} &bull; Seats: <strong className="font-mono-code">{t.seat_numbers}</strong>
                </p>
              </div>
              <Link
                to={`/passenger/bookings/${t.booking_id}`}
                className="mt-4 inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-[#132F54]"
              >
                View / Print / Download PDF <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
