import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Search, Plane, SlidersHorizontal, ArrowRight, CheckCircle } from 'lucide-react';
import { flightApi } from '../../services/api';
import { formatCurrency, formatDateTime, formatDuration, formatTimeOnly } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export default function FlightSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [airports, setAirports] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [results, setResults] = useState({ outbound: [], inbound: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    from: searchParams.get('from') || '',
    to: searchParams.get('to') || '',
    departure_date: searchParams.get('departure_date') || '',
    return_date: searchParams.get('return_date') || '',
    passengers: Number(searchParams.get('passengers') || 1),
    cabin_class: searchParams.get('cabin_class') || 'economy',
    trip_type: searchParams.get('trip_type') || 'one_way',
    airline_id: searchParams.get('airline_id') || '',
    non_stop: 'true',
    sort_by: searchParams.get('sort_by') || 'departure_asc'
  });

  const [selectedOutbound, setSelectedOutbound] = useState(null);
  const [selectedInbound, setSelectedInbound] = useState(null);

  useEffect(() => {
    Promise.all([
      flightApi.getAirports().then((r) => setAirports(r.data.data || [])),
      flightApi.getAirlines().then((r) => setAirlines(r.data.data || []))
    ]).catch(() => {});
  }, []);

  const runSearch = useCallback(async (paramsObj) => {
    setLoading(true);
    setError('');
    try {
      const res = await flightApi.search(paramsObj);
      setResults(res.data.data || { outbound: [], inbound: [] });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to search flights.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runSearch(filters);
  }, [filters, runSearch]);

  const updateFilter = (key, value) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    const sp = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) sp.set(k, String(v));
    });
    setSearchParams(sp, { replace: true });
  };

  const handleBookNow = (flight) => {
    if (filters.trip_type === 'one_way') {
      navigate(`/passenger/book/${flight.flight_id}?passengers=${filters.passengers}&cabin_class=${filters.cabin_class}&trip_type=one_way`);
      return;
    }
    setSelectedOutbound(flight);
  };

  const proceedRoundTrip = () => {
    if (!selectedOutbound || !selectedInbound) return;
    navigate(
      `/passenger/book/${selectedOutbound.flight_id}?return_flight_id=${selectedInbound.flight_id}&passengers=${filters.passengers}&cabin_class=${filters.cabin_class}&trip_type=round_trip`
    );
  };

  const renderFlightCard = (f, isReturn = false) => {
    const isSelected = isReturn
      ? selectedInbound?.flight_id === f.flight_id
      : selectedOutbound?.flight_id === f.flight_id;

    return (
      <div
        key={`${isReturn ? 'ret' : 'out'}-${f.flight_id}`}
        className={`bg-white rounded-2xl border p-5 transition-all ${
          isSelected ? 'border-sky-600 ring-2 ring-sky-200 shadow-md' : 'border-slate-200 hover:shadow-md'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#0B1F3A] text-amber-400 flex items-center justify-center font-mono-code font-bold text-sm shrink-0">
              {f.airline_code}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-heading font-bold text-[#0B1F3A]">{f.airline_name}</h3>
                <span className="font-mono-code text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                  {f.flight_number}
                </span>
                <StatusBadge status={f.flight_status} />
                <span className="text-[11px] font-medium text-slate-400">{f.aircraft_model}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {f.cabin_available_seats} {filters.cabin_class} seats available &bull; Simulated Schedule
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-center gap-6">
            <div>
              <p className="text-xl font-heading font-extrabold text-[#0B1F3A]">{formatTimeOnly(f.departure_time)}</p>
              <p className="text-xs font-semibold text-slate-700">{f.source_code} &bull; {f.source_city}</p>
              <p className="text-[11px] text-slate-400">{formatDateTime(f.departure_time)}</p>
            </div>

            <div className="text-center px-2">
              <p className="text-xs font-semibold text-sky-600">{formatDuration(f.duration_mins)}</p>
              <div className="flex items-center gap-1.5 my-1">
                <span className="w-10 h-px bg-slate-300" />
                <Plane className="w-3.5 h-3.5 text-[#0B1F3A]" />
                <span className="w-10 h-px bg-slate-300" />
              </div>
              <p className="text-[10px] uppercase font-semibold text-emerald-600">Non-Stop</p>
            </div>

            <div className="text-right">
              <p className="text-xl font-heading font-extrabold text-[#0B1F3A]">{formatTimeOnly(f.arrival_time)}</p>
              <p className="text-xs font-semibold text-slate-700">{f.destination_code} &bull; {f.destination_city}</p>
              <p className="text-[11px] text-slate-400">{formatDateTime(f.arrival_time)}</p>
            </div>
          </div>

          <div className="flex sm:flex-row lg:flex-col items-center lg:items-end justify-between gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
            <div className="lg:text-right">
              <p className="text-[11px] uppercase font-semibold text-slate-400 capitalize">{filters.cabin_class} fare</p>
              <p className="text-xl font-heading font-extrabold text-[#0B1F3A]">{formatCurrency(f.display_fare)}</p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to={`/flights/${f.flight_id}`}
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Details
              </Link>
              {isReturn ? (
                <button
                  type="button"
                  onClick={() => setSelectedInbound(f)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                    isSelected ? 'bg-emerald-600 text-white' : 'bg-[#0B1F3A] text-white hover:bg-[#132F54]'
                  }`}
                >
                  {isSelected ? 'Return Selected' : 'Select Return'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleBookNow(f)}
                  className="px-4 py-2 rounded-xl bg-[#0B1F3A] hover:bg-[#132F54] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  {filters.trip_type === 'round_trip'
                    ? (isSelected ? 'Outbound Selected' : 'Select Outbound')
                    : 'Book Seats'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">Flight Search</h1>
        <p className="text-sm text-slate-500 mt-1">
          Live search directly against <span className="font-mono-code text-sky-700">skyroute_airline_db</span> in MySQL
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">From</label>
            <select
              value={filters.from}
              onChange={(e) => updateFilter('from', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="">All Origins</option>
              {airports.map((a) => (
                <option key={a.airport_id} value={a.iata_code}>{a.city} ({a.iata_code})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">To</label>
            <select
              value={filters.to}
              onChange={(e) => updateFilter('to', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="">All Destinations</option>
              {airports.map((a) => (
                <option key={a.airport_id} value={a.iata_code}>{a.city} ({a.iata_code})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Departure Date</label>
            <input
              type="date"
              value={filters.departure_date}
              onChange={(e) => updateFilter('departure_date', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Trip Type</label>
            <select
              value={filters.trip_type}
              onChange={(e) => {
                setSelectedOutbound(null);
                setSelectedInbound(null);
                updateFilter('trip_type', e.target.value);
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="one_way">One-Way</option>
              <option value="round_trip">Round Trip</option>
            </select>
          </div>

          {filters.trip_type === 'round_trip' && (
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Return Date</label>
              <input
                type="date"
                value={filters.return_date}
                onChange={(e) => updateFilter('return_date', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Cabin Class</label>
            <select
              value={filters.cabin_class}
              onChange={(e) => updateFilter('cabin_class', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="economy">Economy</option>
              <option value="business">Business</option>
              <option value="first">First Class</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Passengers</label>
            <select
              value={filters.passengers}
              onChange={(e) => updateFilter('passengers', Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>{n} Passenger{n > 1 ? 's' : ''}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Airline Filter</label>
            <select
              value={filters.airline_id}
              onChange={(e) => updateFilter('airline_id', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="">All Airlines</option>
              {airlines.map((al) => (
                <option key={al.airline_id} value={al.airline_id}>{al.airline_name} ({al.iata_code})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">Sort By</label>
            <select
              value={filters.sort_by}
              onChange={(e) => updateFilter('sort_by', e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="departure_asc">Earliest Departure</option>
              <option value="departure_desc">Latest Departure</option>
              <option value="fare_asc">Lowest Fare</option>
              <option value="fare_desc">Highest Fare</option>
              <option value="duration_asc">Shortest Duration</option>
            </select>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-sky-600" />
            Non-stop flights enabled &bull; Showing real database availability
          </span>
          <button
            type="button"
            onClick={() => setFilters({
              from: '', to: '', departure_date: '', return_date: '',
              passengers: 1, cabin_class: 'economy', trip_type: 'one_way',
              airline_id: '', non_stop: 'true', sort_by: 'departure_asc'
            })}
            className="text-sky-600 font-semibold hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Round-Trip Sticky Bar */}
      {filters.trip_type === 'round_trip' && (selectedOutbound || selectedInbound) && (
        <div className="mb-6 bg-[#0B1F3A] text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-md">
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className={`w-4 h-4 ${selectedOutbound ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span>
                Outbound: {selectedOutbound ? `${selectedOutbound.flight_number} (${formatCurrency(selectedOutbound.display_fare)})` : 'Not selected'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className={`w-4 h-4 ${selectedInbound ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span>
                Return: {selectedInbound ? `${selectedInbound.flight_number} (${formatCurrency(selectedInbound.display_fare)})` : 'Not selected'}
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={!selectedOutbound || !selectedInbound}
            onClick={proceedRoundTrip}
            className="px-5 py-2 rounded-xl bg-amber-400 text-[#0B1F3A] font-bold text-xs disabled:opacity-40 cursor-pointer"
          >
            Proceed to Seat Selection
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>
      )}

      {loading ? (
        <LoadingSpinner label="Querying available flights from MySQL..." />
      ) : (
        <div className="space-y-8">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-heading text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
                <Search className="w-4 h-4 text-sky-600" />
                Outbound Flights ({results.outbound?.length || 0})
              </h2>
            </div>

            {!results.outbound?.length ? (
              <EmptyState
                title="No matching outbound flights found"
                description="Try clearing the departure date or changing your origin/destination airports."
              />
            ) : (
              <div className="space-y-4">
                {results.outbound.map((f) => renderFlightCard(f, false))}
              </div>
            )}
          </div>

          {filters.trip_type === 'round_trip' && (
            <div>
              <h2 className="font-heading text-lg font-bold text-[#0B1F3A] mb-3">
                Return Flights ({results.inbound?.length || 0})
              </h2>
              {!results.inbound?.length ? (
                <EmptyState
                  title="No matching return flights found"
                  description="Ensure both origin and destination are selected for round-trip return flights."
                />
              ) : (
                <div className="space-y-4">
                  {results.inbound.map((f) => renderFlightCard(f, true))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
