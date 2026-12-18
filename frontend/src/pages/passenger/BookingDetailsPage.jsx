import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AlertCircle, XCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { bookingApi } from '../../services/api';
import TicketCard from '../../components/TicketCard';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function BookingDetailsPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelSuccess, setCancelSuccess] = useState('');

  const loadDetails = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookingApi.getDetails(id);
      setData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load booking details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleCancel = async (e) => {
    e.preventDefault();
    setCancelling(true);
    setError('');
    try {
      const res = await bookingApi.cancel(id, cancelReason);
      setCancelSuccess(
        `Booking cancelled. Refund: ${formatCurrency(res.data.data.refund_amount)}, Cancellation Fee: ${formatCurrency(res.data.data.cancellation_fee)}.`
      );
      setShowCancelModal(false);
      await loadDetails();
    } catch (err) {
      setError(err.response?.data?.message || 'Cancellation failed.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading reservation & electronic ticket..." />;
  if (!data?.booking) {
    return (
      <div className="p-6 bg-white rounded-2xl border border-slate-200 text-center">
        <p className="text-rose-600 font-semibold">{error || 'Booking not found.'}</p>
        <Link to="/passenger/bookings" className="text-sky-600 text-sm font-semibold mt-3 inline-block">
          Back to My Bookings
        </Link>
      </div>
    );
  }

  const { booking, passengers, payments, cancellation, cancellation_policies: policies, linked_booking: linked, qr_reference: qrRef } = data;
  const canCancel = ['Pending', 'Confirmed'].includes(booking.booking_status) && new Date(booking.departure_time) > new Date();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <Link to="/passenger/bookings" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0B1F3A]">
          <ArrowLeft className="w-4 h-4" /> Back to My Bookings
        </Link>
        <div className="flex items-center gap-2">
          {booking.booking_status === 'Pending' && booking.payment_status !== 'Successful' && (
            <Link to={`/passenger/payment/${booking.booking_id}`} className="px-4 py-2 rounded-xl bg-amber-400 text-[#0B1F3A] text-xs font-bold">
              Complete Payment
            </Link>
          )}
          {canCancel && (
            <button
              onClick={() => setShowCancelModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
            >
              <XCircle className="w-4 h-4" /> Cancel Booking
            </button>
          )}
        </div>
      </div>

      {cancelSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2 no-print">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{cancelSuccess}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2 no-print">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {linked && (
        <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 text-xs flex flex-wrap items-center justify-between gap-2 no-print">
          <span>
            Round-Trip Paired Leg: <strong>{linked.flight_number}</strong> ({linked.source_code} &rarr; {linked.destination_code}) &bull; PNR: <span className="font-mono-code font-bold">{linked.pnr}</span>
          </span>
          <Link to={`/passenger/bookings/${linked.booking_id}`} className="font-bold underline">
            View Paired Ticket
          </Link>
        </div>
      )}

      {/* Electronic Ticket with QR, Print & PDF */}
      <TicketCard booking={booking} passengers={passengers} qrReference={qrRef} />

      {/* Payment & Cancellation Records */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="font-heading text-base font-bold text-[#0B1F3A] mb-3">Payment Transactions</h3>
          {payments.length === 0 ? (
            <p className="text-xs text-slate-500">No payment attempts recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {payments.map((py) => (
                <div key={py.payment_id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-mono-code font-bold text-[#0B1F3A]">{py.transaction_ref}</p>
                    <p className="text-slate-500">{py.payment_method} ({py.masked_account_info}) &bull; {formatDateTime(py.payment_date)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-800">{formatCurrency(py.amount)}</p>
                    <StatusBadge status={py.payment_status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="font-heading text-base font-bold text-[#0B1F3A] mb-3">
            {cancellation ? 'Cancellation & Refund Record' : 'Configurable Cancellation Policy'}
          </h3>
          {cancellation ? (
            <div className="space-y-2 text-xs bg-rose-50/50 border border-rose-200 rounded-xl p-4">
              <div className="flex justify-between"><span className="text-slate-500">Reason</span><span className="font-semibold">{cancellation.cancellation_reason}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Refund Percentage</span><span className="font-semibold">{cancellation.refund_percentage}%</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Cancellation Fee</span><span className="font-semibold">{formatCurrency(cancellation.cancellation_fee)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Refund Amount</span><span className="font-bold text-emerald-700">{formatCurrency(cancellation.refund_amount)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Refund Ref</span><span className="font-mono-code font-bold">{cancellation.refund_transaction_ref || 'N/A'}</span></div>
            </div>
          ) : (
            <div className="space-y-2 text-xs">
              {policies?.map((pol) => (
                <div key={pol.policy_id} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="font-medium text-slate-700">{pol.policy_name}</span>
                  <span className="font-semibold text-[#0B1F3A]">
                    {pol.refund_percentage}% refund (Fee: {formatCurrency(pol.flat_cancellation_fee)})
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 no-print">
          <form onSubmit={handleCancel} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-heading text-lg font-bold text-[#0B1F3A]">Confirm Booking Cancellation</h3>
            <p className="text-xs text-slate-500">
              Cancelling PNR <strong>{booking.pnr}</strong> releases your reserved seats immediately and computes any applicable refund using active MySQL cancellation policy rules. Historical records remain preserved.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Cancellation Reason *</label>
              <textarea
                required
                minLength={3}
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g., Change in travel plans"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowCancelModal(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold cursor-pointer">
                Keep Booking
              </button>
              <button type="submit" disabled={cancelling} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50">
                {cancelling ? 'Cancelling...' : 'Confirm Cancel'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
