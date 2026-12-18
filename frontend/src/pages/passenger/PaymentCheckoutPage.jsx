import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { CreditCard, ShieldAlert, CheckCircle2, AlertTriangle, Lock } from 'lucide-react';
import { bookingApi, paymentApi } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function PaymentCheckoutPage() {
  const { bookingId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const linkedBookingId = searchParams.get('linked_booking_id');

  const [details, setDetails] = useState(null);
  const [linkedDetails, setLinkedDetails] = useState(null);
  const [method, setMethod] = useState('UPI');
  const [accountRef, setAccountRef] = useState('demo@upi');
  const [simulateOutcome, setSimulateOutcome] = useState('success');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await bookingApi.getDetails(bookingId);
        setDetails(res.data.data);
        if (linkedBookingId) {
          const res2 = await bookingApi.getDetails(linkedBookingId);
          setLinkedDetails(res2.data.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load booking for payment.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [bookingId, linkedBookingId]);

  const handlePayment = async (e) => {
    e.preventDefault();
    setError('');
    setProcessing(true);
    try {
      await paymentApi.process({
        booking_id: Number(bookingId),
        linked_booking_id: linkedBookingId ? Number(linkedBookingId) : null,
        payment_method: method,
        account_reference: accountRef,
        simulate_outcome: simulateOutcome
      });
      navigate(`/passenger/bookings/${bookingId}`, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed. Please retry.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <LoadingSpinner label="Preparing simulated payment checkout..." />;

  const booking = details?.booking;
  const totalPayable =
    Number(booking?.total_amount || 0) + Number(linkedDetails?.booking?.total_amount || 0);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Simulated Payment Gateway</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Academic payment simulation — do not enter real card numbers, CVVs, or banking passwords.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
        <div>
          <span className="font-bold">Academic Simulation Notice:</span> Only a masked reference (e.g., last 4 demo digits or demo UPI handle) is recorded in MySQL. No real financial transaction occurs.
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <form onSubmit={handlePayment} className="md:col-span-3 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Payment Method</label>
            <div className="grid grid-cols-2 gap-2.5">
              {['UPI', 'Credit Card', 'Debit Card', 'Net Banking'].map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => {
                    setMethod(m);
                    setAccountRef(m === 'UPI' ? 'demo@upi' : m === 'Net Banking' ? 'DEMO-BANK' : 'DEMO-4242');
                  }}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    method === m
                      ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
              {method === 'UPI' ? 'Demo UPI Handle' : 'Demo Reference Label (No Real Card/CVV)'}
            </label>
            <input
              required
              value={accountRef}
              onChange={(e) => setAccountRef(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-2">
              Gateway Simulation Mode (For DBMS Evaluation)
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setSimulateOutcome('success')}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                  simulateOutcome === 'success'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                Simulate Success
              </button>
              <button
                type="button"
                onClick={() => setSimulateOutcome('fail')}
                className={`py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                  simulateOutcome === 'fail'
                    ? 'bg-rose-50 border-rose-500 text-rose-800'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                Simulate Failure
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={processing}
            className="w-full py-3 rounded-xl bg-[#0B1F3A] hover:bg-[#132F54] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Lock className="w-4 h-4 text-amber-400" />
            {processing ? 'Processing Transaction...' : `Pay ${formatCurrency(totalPayable)}`}
          </button>
        </form>

        <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit">
          <div className="flex items-center gap-2 text-[#0B1F3A] font-heading font-bold">
            <CreditCard className="w-5 h-5 text-sky-600" />
            Order Summary
          </div>
          <div className="text-xs space-y-2 border-t border-slate-100 pt-3">
            <div className="flex justify-between">
              <span className="text-slate-500">Outbound PNR</span>
              <span className="font-mono-code font-bold">{booking?.pnr}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Flight</span>
              <span className="font-semibold">{booking?.flight_number} ({booking?.source_code} &rarr; {booking?.destination_code})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Outbound Total</span>
              <span className="font-semibold">{formatCurrency(booking?.total_amount)}</span>
            </div>
            {linkedDetails?.booking && (
              <>
                <div className="flex justify-between pt-2 border-t border-slate-100">
                  <span className="text-slate-500">Return PNR</span>
                  <span className="font-mono-code font-bold">{linkedDetails.booking.pnr}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Return Total</span>
                  <span className="font-semibold">{formatCurrency(linkedDetails.booking.total_amount)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-extrabold text-[#0B1F3A]">
              <span>Total Amount</span>
              <span>{formatCurrency(totalPayable)}</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 p-2.5 rounded-lg">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Seats locked atomically in MySQL until payment completes.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
