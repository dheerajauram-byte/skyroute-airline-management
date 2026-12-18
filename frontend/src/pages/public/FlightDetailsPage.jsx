import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Plane, Clock, MapPin, Armchair, ArrowLeft, ArrowRight } from 'lucide-react';
import { flightApi } from '../../services/api';
import { formatCurrency, formatDateTime, formatDuration } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function FlightDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [flight, setFlight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    flightApi
      .getDetails(id)
      .then((res) => setFlight(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Flight not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading flight details..." />;
  if (error || !flight) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <p className="text-rose-600 font-semibold">{error || 'Flight not found'}</p>
        <Link to="/search" className="text-sky-600 text-sm font-semibold hover:underline mt-3 inline-block">
          Back to Flight Search
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0B1F3A] mb-5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-[#0B1F3A] to-[#132F54] text-white p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-amber-300 font-bold">
              {flight.airline_name} &bull; Simulated Flight
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold mt-1">
              Flight {flight.flight_number}
            </h1>
            <p className="text-sm text-sky-200 mt-1">
              {flight.manufacturer} {flight.aircraft_model} ({flight.registration_number})
            </p>
          </div>
          <StatusBadge status={flight.flight_status} />
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center bg-slate-50 rounded-2xl p-5 border border-slate-200">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase">Departure</span>
              <p className="text-3xl font-heading font-extrabold text-[#0B1F3A] mt-1">{flight.source_code}</p>
              <p className="text-sm font-semibold text-slate-700">{flight.source_city}, {flight.source_country}</p>
              <p className="text-xs text-slate-500 mt-1">{flight.source_airport_name}</p>
              <p className="text-xs font-semibold text-sky-700 mt-2">{formatDateTime(flight.departure_time)}</p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-bold">
                <Clock className="w-3.5 h-3.5" /> {formatDuration(flight.duration_mins)}
              </div>
              <div className="my-3 flex items-center justify-center gap-2">
                <span className="h-px w-14 bg-slate-300" />
                <Plane className="w-5 h-5 text-[#0B1F3A]" />
                <span className="h-px w-14 bg-slate-300" />
              </div>
              <p className="text-xs text-slate-500">{flight.distance_km} km &bull; Non-stop</p>
            </div>

            <div className="md:text-right">
              <span className="text-xs font-bold text-slate-400 uppercase">Arrival</span>
              <p className="text-3xl font-heading font-extrabold text-[#0B1F3A] mt-1">{flight.destination_code}</p>
              <p className="text-sm font-semibold text-slate-700">{flight.destination_city}, {flight.destination_country}</p>
              <p className="text-xs text-slate-500 mt-1">{flight.destination_airport_name}</p>
              <p className="text-xs font-semibold text-sky-700 mt-2">{formatDateTime(flight.arrival_time)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { cabin: 'economy', label: 'Economy Class', fare: flight.base_fare, avail: flight.available_economy },
              { cabin: 'business', label: 'Business Class', fare: flight.business_fare, avail: flight.available_business },
              { cabin: 'first', label: 'First Class', fare: flight.first_class_fare, avail: flight.available_first }
            ].map((c) => (
              <div key={c.cabin} className="rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading font-bold text-[#0B1F3A]">{c.label}</h3>
                    <Armchair className="w-4 h-4 text-sky-600" />
                  </div>
                  <p className="text-2xl font-heading font-extrabold text-[#0B1F3A] mt-2">{formatCurrency(c.fare)}</p>
                  <p className="text-xs text-slate-500 mt-1">{c.avail} seats currently available</p>
                </div>
                <button
                  disabled={Number(c.avail) <= 0 || ['Cancelled', 'Departed', 'Landed'].includes(flight.flight_status)}
                  onClick={() => navigate(`/passenger/book/${flight.flight_id}?passengers=1&cabin_class=${c.cabin}`)}
                  className="mt-4 w-full py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#132F54] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
                >
                  Book {c.label} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600 bg-slate-50 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-800 block">Origin Terminal Info</span>
                {flight.source_terminal_info || `Terminal ${flight.terminal || 'T1'}, Gate ${flight.gate_number || 'TBA'}`}
              </div>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-800 block">Destination Terminal Info</span>
                {flight.destination_terminal_info || 'Main Arrivals Terminal'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
