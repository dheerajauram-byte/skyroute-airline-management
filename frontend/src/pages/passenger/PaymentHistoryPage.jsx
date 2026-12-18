import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { paymentApi } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export default function PaymentHistoryPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    paymentApi
      .getMyPayments()
      .then((res) => setPayments(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading payment history..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Payment History</h1>
        <p className="text-sm text-slate-500 mt-0.5">Simulated academic payment transactions linked to your bookings.</p>
      </div>

      {payments.length === 0 ? (
        <EmptyState title="No payments found" description="Your simulated payment records will appear here after checkout." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500">
                <th className="py-3 px-4">Transaction Ref</th>
                <th className="py-3 px-4">PNR / Flight</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Booking</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((py) => (
                <tr key={py.payment_id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono-code text-xs font-bold text-[#0B1F3A]">{py.transaction_ref}</td>
                  <td className="py-3 px-4">
                    <span className="font-mono-code font-semibold">{py.pnr}</span>
                    <span className="block text-xs text-slate-500">{py.flight_number} ({py.source_code} &rarr; {py.destination_code})</span>
                  </td>
                  <td className="py-3 px-4 text-xs">{py.payment_method} <span className="block text-slate-400">{py.masked_account_info}</span></td>
                  <td className="py-3 px-4 text-xs text-slate-600">{formatDateTime(py.payment_date)}</td>
                  <td className="py-3 px-4 font-semibold">{formatCurrency(py.amount)}</td>
                  <td className="py-3 px-4"><StatusBadge status={py.payment_status} /></td>
                  <td className="py-3 px-4 text-right">
                    <Link to={`/passenger/bookings/${py.booking_id}`} className="text-xs font-semibold text-sky-600 hover:underline">View</Link>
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
