import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { AlertCircle, Tag, CheckCircle2, ArrowRight, Users } from 'lucide-react';
import { flightApi, bookingApi, passengerApi } from '../../services/api';
import SeatMapSelector from '../../components/SeatMapSelector';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function BookFlightFlowPage() {
  const { flightId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const returnFlightId = searchParams.get('return_flight_id');
  const paxCount = Math.max(1, Math.min(9, Number(searchParams.get('passengers') || 1)));
  const cabinClass = searchParams.get('cabin_class') || 'economy';
  const tripType = returnFlightId ? 'round_trip' : (searchParams.get('trip_type') || 'one_way');

  const [outboundFlight, setOutboundFlight] = useState(null);
  const [inboundFlight, setInboundFlight] = useState(null);
  const [outboundSeats, setOutboundSeats] = useState([]);
  const [inboundSeats, setInboundSeats] = useState([]);
  const [selectedOutIds, setSelectedOutIds] = useState([]);
  const [selectedInIds, setSelectedInIds] = useState([]);

  const [passengers, setPassengers] = useState(() =>
    Array.from({ length: paxCount }, (_, idx) => ({
      full_name: '',
      age: 26,
      gender: 'Male',
      id_type: 'Passport',
      id_number: '',
      is_primary: idx === 0
    }))
  );

  const [promoCode, setPromoCode] = useState('');
  const [farePreview, setFarePreview] = useState(null);
  const [promoMsg, setPromoMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const requests = [
          flightApi.getDetails(flightId),
          flightApi.getSeatMap(flightId),
          passengerApi.getProfile().catch(() => null)
        ];
        if (returnFlightId) {
          requests.push(flightApi.getDetails(returnFlightId), flightApi.getSeatMap(returnFlightId));
        }
        const results = await Promise.all(requests);
        setOutboundFlight(results[0].data.data);
        setOutboundSeats(results[1].data.data.seats || []);

        const profile = results[2]?.data?.data;
        if (profile) {
          setPassengers((prev) =>
            prev.map((p, i) =>
              i === 0
                ? {
                    ...p,
                    full_name: `${profile.first_name || ''} ${profile.last_name || ''}`.trim(),
                    gender: ['Male', 'Female', 'Other'].includes(profile.gender) ? profile.gender : 'Male',
                    id_number: profile.passport_number || 'P1234567'
                  }
                : p
            )
          );
        }

        if (returnFlightId) {
          setInboundFlight(results[3].data.data);
          setInboundSeats(results[4].data.data.seats || []);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load flight and seat map.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [flightId, returnFlightId]);

  const toggleSeat = (seat, isReturn = false) => {
    const selected = isReturn ? selectedInIds : selectedOutIds;
    const setter = isReturn ? setSelectedInIds : setSelectedOutIds;
    if (selected.includes(seat.inventory_id)) {
      setter(selected.filter((id) => id !== seat.inventory_id));
    } else if (selected.length < paxCount) {
      setter([...selected, seat.inventory_id]);
    }
  };

  const calculatePreview = async (codeOverride = promoCode) => {
    if (selectedOutIds.length !== paxCount) return;
    if (returnFlightId && selectedInIds.length !== paxCount) return;
    setPromoMsg('');
    try {
      const res = await bookingApi.previewFare({
        flight_id: Number(flightId),
        inventory_ids: selectedOutIds,
        return_flight_id: returnFlightId ? Number(returnFlightId) : null,
        return_inventory_ids: selectedInIds,
        promo_code: codeOverride
      });
      setFarePreview(res.data.data);
      if (codeOverride && res.data.data.promo_applied) {
        setPromoMsg(`Promo ${res.data.data.promo_applied} applied!`);
      }
    } catch (err) {
      setPromoMsg(err.response?.data?.message || 'Unable to apply promo code.');
    }
  };

  useEffect(() => {
    if (selectedOutIds.length === paxCount && (!returnFlightId || selectedInIds.length === paxCount)) {
      calculatePreview(promoCode);
    } else {
      setFarePreview(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedOutIds, selectedInIds]);

  const handlePassengerChange = (idx, field, val) => {
    setPassengers((prev) => prev.map((p, i) => (i === idx ? { ...p, [field]: val } : p)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (selectedOutIds.length !== paxCount) {
      setError(`Please select ${paxCount} seat(s) for the outbound flight.`);
      return;
    }
    if (returnFlightId && selectedInIds.length !== paxCount) {
      setError(`Please select ${paxCount} seat(s) for the return flight.`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookingApi.create({
        flight_id: Number(flightId),
        return_flight_id: returnFlightId ? Number(returnFlightId) : null,
        trip_type: tripType,
        cabin_class: cabinClass,
        inventory_ids: selectedOutIds,
        return_inventory_ids: selectedInIds,
        passengers,
        promo_code: promoCode.trim()
      });

      const { outbound, inbound } = res.data.data;
      const q = inbound ? `?linked_booking_id=${inbound.booking_id}` : '';
      navigate(`/passenger/payment/${outbound.booking_id}${q}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking reservation failed. Please review seat availability.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading cabin seat configuration..." />;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">
          Seat Selection &amp; Traveler Details
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {outboundFlight?.flight_number} ({outboundFlight?.source_code} &rarr; {outboundFlight?.destination_code}) &bull; {formatDateTime(outboundFlight?.departure_time)}
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Passenger Manifest Form */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            <h2 className="font-heading text-base font-bold text-[#0B1F3A] flex items-center gap-2">
              <Users className="w-4 h-4 text-sky-600" />
              Traveler Information ({paxCount} Passenger{paxCount > 1 ? 's' : ''})
            </h2>

            {passengers.map((p, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="sm:col-span-2 lg:col-span-3 text-xs font-bold text-[#0B1F3A] uppercase">
                  Passenger {idx + 1} {idx === 0 ? '(Primary)' : ''}
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Full Name *</label>
                  <input
                    required
                    value={p.full_name}
                    onChange={(e) => handlePassengerChange(idx, 'full_name', e.target.value)}
                    placeholder="As on Government ID"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Age *</label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    required
                    value={p.age}
                    onChange={(e) => handlePassengerChange(idx, 'age', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Gender *</label>
                  <select
                    value={p.gender}
                    onChange={(e) => handlePassengerChange(idx, 'gender', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">ID Type *</label>
                  <select
                    value={p.id_type}
                    onChange={(e) => handlePassengerChange(idx, 'id_type', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Passport">Passport</option>
                    <option value="Aadhaar">Aadhaar</option>
                    <option value="PAN">PAN</option>
                    <option value="Driving License">Driving License</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">ID / Passport Number *</label>
                  <input
                    required
                    value={p.id_number}
                    onChange={(e) => handlePassengerChange(idx, 'id_number', e.target.value)}
                    placeholder="Document reference"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Outbound Seat Map */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-sky-700 mb-2">
              Outbound: {outboundFlight?.flight_number} ({outboundFlight?.source_code} &rarr; {outboundFlight?.destination_code})
            </p>
            <SeatMapSelector
              seats={outboundSeats}
              selectedIds={selectedOutIds}
              onToggleSeat={(seat) => toggleSeat(seat, false)}
              requiredCount={paxCount}
              filterCabin={cabinClass}
            />
          </div>

          {/* Return Seat Map if Round-Trip */}
          {returnFlightId && inboundFlight && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-sky-700 mb-2">
                Return: {inboundFlight.flight_number} ({inboundFlight.source_code} &rarr; {inboundFlight.destination_code})
              </p>
              <SeatMapSelector
                seats={inboundSeats}
                selectedIds={selectedInIds}
                onToggleSeat={(seat) => toggleSeat(seat, true)}
                requiredCount={paxCount}
                filterCabin={cabinClass}
              />
            </div>
          )}
        </div>

        {/* Sticky Fare Summary */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sticky top-20 space-y-4">
            <h2 className="font-heading text-lg font-bold text-[#0B1F3A] border-b border-slate-100 pb-3">
              Booking Summary
            </h2>

            <div className="text-xs space-y-2 text-slate-600">
              <div className="flex justify-between">
                <span>Cabin Class</span>
                <span className="font-semibold capitalize text-slate-900">{cabinClass}</span>
              </div>
              <div className="flex justify-between">
                <span>Outbound Seats</span>
                <span className="font-mono-code font-bold text-[#0B1F3A]">
                  {outboundSeats
                    .filter((s) => selectedOutIds.includes(s.inventory_id))
                    .map((s) => s.seat_number)
                    .join(', ') || 'Select seats'}
                </span>
              </div>
              {returnFlightId && (
                <div className="flex justify-between">
                  <span>Return Seats</span>
                  <span className="font-mono-code font-bold text-[#0B1F3A]">
                    {inboundSeats
                      .filter((s) => selectedInIds.includes(s.inventory_id))
                      .map((s) => s.seat_number)
                      .join(', ') || 'Select seats'}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100">
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1.5">
                Promotional Code
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="SKYFIRST15"
                    className="w-full pl-8 pr-2 py-2 rounded-lg border border-slate-300 text-xs font-mono-code uppercase"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => calculatePreview(promoCode)}
                  className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {promoMsg && <p className="text-[11px] text-sky-700 mt-1.5 font-medium">{promoMsg}</p>}
            </div>

            {farePreview ? (
              <div className="pt-3 border-t border-slate-100 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Base &amp; Seat Subtotal</span>
                  <span>{formatCurrency(farePreview.subtotal)}</span>
                </div>
                {farePreview.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Promo Discount</span>
                    <span>-{formatCurrency(farePreview.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Aviation Taxes &amp; GST (12%)</span>
                  <span>{formatCurrency(farePreview.tax)}</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-[#0B1F3A] pt-2 border-t border-slate-200">
                  <span>Total Payable</span>
                  <span>{formatCurrency(farePreview.total)}</span>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-slate-50 text-xs text-slate-500">
                Select {paxCount} seat(s) to calculate live fare, taxes, and discounts.
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !farePreview}
              className="w-full py-3 rounded-xl bg-[#0B1F3A] hover:bg-[#132F54] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-400" />
              {submitting ? 'Locking Seats...' : 'Reserve & Proceed to Payment'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
