import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { adminApi } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ManageOffersPage() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    promo_code: '', title: '', description: '', discount_type: 'percentage',
    discount_value: 15, min_booking_amount: 3000, max_discount: 2000,
    valid_from: new Date().toISOString().slice(0, 16),
    valid_until: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 16),
    usage_limit: 200
  });
  const [msg, setMsg] = useState('');

  const load = () => {
    setLoading(true);
    adminApi.getOffers().then((r) => setOffers(r.data.data || [])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const createOffer = async (e) => {
    e.preventDefault();
    await adminApi.createOffer(form);
    setMsg('Promotional offer created.');
    setForm({ ...form, promo_code: '', title: '', description: '' });
    load();
  };

  const toggle = async (offer) => {
    await adminApi.toggleOffer(offer.offer_id, !offer.is_active);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Promotional Offers</h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage discount promo codes validated during booking checkout.</p>
      </div>
      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">{msg}</div>}

      <form onSubmit={createOffer} className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input required placeholder="Promo Code (e.g. WINTER20)" value={form.promo_code} onChange={(e) => setForm({ ...form, promo_code: e.target.value.toUpperCase() })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input required placeholder="Offer Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <select value={form.discount_type} onChange={(e) => setForm({ ...form, discount_type: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="percentage">Percentage (%)</option>
          <option value="flat">Flat Amount (INR)</option>
        </select>
        <input type="number" required placeholder="Discount Value" value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input type="number" required placeholder="Min Booking (INR)" value={form.min_booking_amount} onChange={(e) => setForm({ ...form, min_booking_amount: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <button type="submit" className="px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> Add Offer
        </button>
      </form>

      {loading ? <LoadingSpinner /> : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left uppercase text-slate-500">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Title</th>
                <th className="py-3 px-4">Discount</th>
                <th className="py-3 px-4">Usage</th>
                <th className="py-3 px-4">Valid Until</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {offers.map((o) => (
                <tr key={o.offer_id}>
                  <td className="py-3 px-4 font-mono-code font-bold text-[#0B1F3A]">{o.promo_code}</td>
                  <td className="py-3 px-4 font-semibold">{o.title}</td>
                  <td className="py-3 px-4">{o.discount_type === 'percentage' ? `${o.discount_value}%` : formatCurrency(o.discount_value)}</td>
                  <td className="py-3 px-4">{o.used_count} / {o.usage_limit}</td>
                  <td className="py-3 px-4">{formatDateTime(o.valid_until)}</td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => toggle(o)} className={`px-3 py-1 rounded-full font-semibold cursor-pointer ${o.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {o.is_active ? 'Active' : 'Disabled'}
                    </button>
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
