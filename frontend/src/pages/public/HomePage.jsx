import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  PlaneTakeoff,
  PlaneLanding,
  Calendar,
  Users,
  ShieldCheck,
  Clock,
  Armchair,
  CreditCard,
  ArrowRight,
  Star,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import heroAircraft from '../../assets/hero-aircraft.jpg';
import terminalLounge from '../../assets/terminal-lounge.jpg';
import cabinInterior from '../../assets/cabin-interior.jpg';
import { flightApi } from '../../services/api';
import { formatCurrency, formatDateTime, formatDuration } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';

const POPULAR_DESTINATIONS = [
  { code: 'DEL', city: 'New Delhi', country: 'India', tagline: 'Capital Hub & T3 International', fromCode: 'HYD', fareHint: 'From ₹4,450' },
  { code: 'DXB', city: 'Dubai', country: 'UAE', tagline: 'Direct Gulf Corridor', fromCode: 'HYD', fareHint: 'From ₹13,900' },
  { code: 'SIN', city: 'Singapore', country: 'Singapore', tagline: 'Changi Southeast Gateway', fromCode: 'BLR', fareHint: 'From ₹18,400' },
  { code: 'LHR', city: 'London', country: 'United Kingdom', tagline: 'Non-Stop Dreamliner Service', fromCode: 'DEL', fareHint: 'From ₹32,500' }
];

const DEMO_TESTIMONIALS = [
  {
    name: 'Ananya K. (Demo Review)',
    route: 'HYD → DEL',
    quote: 'Seat selection and instant PDF e-ticket generation with QR verification made check-in effortless.',
    rating: 5
  },
  {
    name: 'Vikram P. (Demo Review)',
    route: 'HYD → DXB',
    quote: 'Transparent fare breakdown with promo code support and instant simulated UPI confirmation.',
    rating: 5
  },
  {
    name: 'Meera N. (Demo Review)',
    route: 'BLR → SIN',
    quote: 'Clear cabin layout and hassle-free cancellation policy visibility before booking.',
    rating: 5
  }
];

export default function HomePage() {
  const navigate = useNavigate();
  const [airports, setAirports] = useState([]);
  const [featuredFlights, setFeaturedFlights] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  const [tripType, setTripType] = useState('one_way');
  const [from, setFrom] = useState('HYD');
  const [to, setTo] = useState('DEL');
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [passengers, setPassengers] = useState(1);
  const [cabinClass, setCabinClass] = useState('economy');

  useEffect(() => {
    Promise.all([
      flightApi.getAirports().then((r) => setAirports(r.data.data || [])),
      flightApi.getFeatured().then((r) => setFeaturedFlights(r.data.data || [])),
      flightApi.getOffers().then((r) => setOffers(r.data.data || []))
    ])
      .catch(() => {})
      .finally(() => setLoadingFeatured(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams({
      from,
      to,
      passengers: String(passengers),
      cabin_class: cabinClass,
      trip_type: tripType
    });
    if (departureDate) params.set('departure_date', departureDate);
    if (tripType === 'round_trip' && returnDate) params.set('return_date', returnDate);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative bg-[#0B1F3A] text-white overflow-hidden">
        <img
          src={heroAircraft}
          alt="SkyRoute commercial jetliner above clouds"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1F3A]/80 via-[#0B1F3A]/70 to-[#0B1F3A]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Simulated Academic Airline Reservation Platform &bull; MySQL 8.0
            </span>
            <h1 className="font-heading text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Fly Smarter Across India &amp; Global Hubs with{' '}
              <span className="text-sky-400">SkyRoute</span>
            </h1>
            <p className="mt-4 text-slate-200 text-base sm:text-lg max-w-2xl leading-relaxed">
              Real-time seat inventory locking, atomic reservation transactions, interactive cabin selection, and instant QR-verified electronic tickets.
            </p>
          </div>

          {/* SEARCH WIDGET */}
          <form
            onSubmit={handleSearch}
            className="mt-8 bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="inline-flex rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setTripType('one_way')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    tripType === 'one_way' ? 'bg-[#0B1F3A] text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  One-Way
                </button>
                <button
                  type="button"
                  onClick={() => setTripType('round_trip')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    tripType === 'round_trip' ? 'bg-[#0B1F3A] text-white shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Round Trip
                </button>
              </div>
              <span className="text-xs text-slate-500">
                Leave date blank to browse all upcoming scheduled flights
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  From
                </label>
                <div className="relative">
                  <PlaneTakeoff className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <select
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-sky-500 outline-none"
                  >
                    <option value="">Any Origin</option>
                    {airports.map((a) => (
                      <option key={a.airport_id} value={a.iata_code}>
                        {a.city} ({a.iata_code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  To
                </label>
                <div className="relative">
                  <PlaneLanding className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <select
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-sky-500 outline-none"
                  >
                    <option value="">Any Destination</option>
                    {airports.map((a) => (
                      <option key={a.airport_id} value={a.iata_code}>
                        {a.city} ({a.iata_code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Departure Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="date"
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>
              </div>

              {tripType === 'round_trip' ? (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Return Date
                  </label>
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Cabin Class
                  </label>
                  <select
                    value={cabinClass}
                    onChange={(e) => setCabinClass(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-sky-500 outline-none"
                  >
                    <option value="economy">Economy</option>
                    <option value="business">Business</option>
                    <option value="first">First Class</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Passengers
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <select
                    value={passengers}
                    onChange={(e) => setPassengers(Number(e.target.value))}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:ring-2 focus:ring-sky-500 outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>{n} {n === 1 ? 'Passenger' : 'Passengers'}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-sky-600 to-[#0B1F3A] hover:opacity-95 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  Search Flights
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* ACTIVE PROMO OFFERS STRIP */}
      {offers.length > 0 && (
        <section className="bg-amber-50 border-b border-amber-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-amber-900">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Active Promo Offers:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {offers.slice(0, 3).map((o) => (
                <span
                  key={o.offer_id}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-amber-300 text-xs font-semibold text-[#0B1F3A]"
                >
                  <span className="font-mono-code text-amber-700">{o.promo_code}</span>
                  <span className="text-slate-500 font-normal">&bull; {o.title}</span>
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* POPULAR DESTINATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-sky-600">Network Corridors</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
              Popular Destinations
            </h2>
          </div>
          <Link to="/search" className="text-sm font-semibold text-sky-600 hover:underline inline-flex items-center gap-1">
            Explore all routes <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {POPULAR_DESTINATIONS.map((d) => (
            <button
              key={d.code}
              onClick={() => navigate(`/search?from=${d.fromCode}&to=${d.code}`)}
              className="group text-left bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg hover:border-sky-300 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="px-2.5 py-1 rounded-lg bg-[#0B1F3A] text-amber-300 font-mono-code text-xs font-bold">
                  {d.fromCode} &rarr; {d.code}
                </span>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  {d.fareHint}
                </span>
              </div>
              <h3 className="font-heading text-lg font-bold text-[#0B1F3A] group-hover:text-sky-600 transition-colors">
                {d.city}
              </h3>
              <p className="text-xs text-slate-500 mt-1">{d.country} &bull; {d.tagline}</p>
            </button>
          ))}
        </div>
      </section>

      {/* FEATURED FLIGHTS FROM MYSQL */}
      <section className="bg-white border-y border-slate-200/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-sky-600">Live MySQL Inventory</p>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
                Featured Upcoming Flights (Simulated Demo)
              </h2>
            </div>
            <Link to="/search" className="text-sm font-semibold text-sky-600 hover:underline inline-flex items-center gap-1">
              View full schedule <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-48 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : featuredFlights.length === 0 ? (
            <p className="text-sm text-slate-500">No upcoming flights available right now.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredFlights.slice(0, 4).map((f) => (
                <div
                  key={f.flight_id}
                  className="bg-slate-50/70 rounded-2xl border border-slate-200 p-5 flex flex-col justify-between hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold text-[#0B1F3A]">
                        {f.airline_name} &bull; {f.flight_number}
                      </span>
                      <StatusBadge status={f.flight_status} />
                    </div>
                    <div className="flex items-center justify-between my-3">
                      <div>
                        <p className="text-xl font-heading font-extrabold text-[#0B1F3A]">{f.source_code}</p>
                        <p className="text-[11px] text-slate-500">{f.source_city}</p>
                      </div>
                      <div className="text-center px-2">
                        <p className="text-[10px] font-semibold text-sky-600">{formatDuration(f.duration_mins)}</p>
                        <div className="w-14 h-px bg-slate-300 my-1" />
                        <p className="text-[10px] text-slate-400">Non-stop</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-heading font-extrabold text-[#0B1F3A]">{f.destination_code}</p>
                        <p className="text-[11px] text-slate-500">{f.destination_city}</p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500">{formatDateTime(f.departure_time)}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase text-slate-400 font-semibold">Economy from</p>
                      <p className="text-base font-bold text-[#0B1F3A]">{formatCurrency(f.base_fare)}</p>
                    </div>
                    <Link
                      to={`/flights/${f.flight_id}`}
                      className="px-3.5 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-[#132F54]"
                    >
                      Select
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* WHY CHOOSE SKYROUTE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-sky-600">Engineered for Integrity</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
              Why Choose SkyRoute
            </h2>
            <p className="text-slate-600 mt-3 text-sm sm:text-base leading-relaxed">
              Built on a 3NF-normalized MySQL 8.0 relational database, SkyRoute guarantees zero overbooking, atomic payment synchronization, and transparent fare and refund policies.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-7">
              {[
                { icon: ShieldCheck, title: 'Zero Double-Booking', desc: 'Row-level FOR UPDATE locks and composite unique constraints prevent duplicate seat reservations.' },
                { icon: Armchair, title: 'Interactive Seat Maps', desc: 'Choose Economy, Business, or First Class seats with real-time cabin availability.' },
                { icon: CreditCard, title: 'Atomic Transactions', desc: 'Automatic transaction rollback ensures seats and payments never fall out of sync.' },
                { icon: Clock, title: 'Instant QR E-Tickets', desc: 'Download PDF boarding passes with safe QR verification references immediately.' }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="bg-white rounded-2xl border border-slate-200 p-4">
                    <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-3">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-heading font-bold text-sm text-[#0B1F3A]">{item.title}</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <img
              src={cabinInterior}
              alt="SkyRoute Business Class Cabin"
              className="rounded-2xl object-cover h-72 w-full shadow-md border border-slate-200"
            />
            <img
              src={terminalLounge}
              alt="SkyRoute Departure Lounge"
              className="rounded-2xl object-cover h-72 w-full shadow-md border border-slate-200 mt-6"
            />
          </div>
        </div>
      </section>

      {/* BOOKING PROCESS */}
      <section className="bg-[#0B1F3A] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-400">Seamless 4-Step Flow</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold mt-1">How SkyRoute Booking Works</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { step: '01', title: 'Search Flights', desc: 'Filter live MySQL flight schedules by route, date, cabin class, and fare.' },
              { step: '02', title: 'Select Cabin & Seats', desc: 'Pick exact window, middle, or aisle seats from the aircraft layout.' },
              { step: '03', title: 'Simulated Payment', desc: 'Apply promo codes and complete UPI, Card, or Net Banking checkout.' },
              { step: '04', title: 'Receive E-Ticket', desc: 'Get an instant unique PNR and downloadable PDF ticket with QR code.' }
            ].map((s) => (
              <div key={s.step} className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <span className="font-mono-code text-2xl font-bold text-amber-400">{s.step}</span>
                <h3 className="font-heading text-lg font-bold mt-2">{s.title}</h3>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DEMO TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
            Clearly Identified Demo Content
          </span>
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-2">
            Passenger Feedback (Simulated Reviews)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {DEMO_TESTIMONIALS.map((t) => (
            <div key={t.name} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center gap-1 text-amber-400 mb-3">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="font-bold text-[#0B1F3A]">{t.name}</span>
                <span className="font-mono-code text-sky-600 font-semibold">{t.route}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
