import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    city: '',
    country: 'India',
    gender: 'Prefer not to say',
    passport_number: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/passenger', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-slate-50 via-sky-50/30 to-slate-100">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-lg border border-slate-200 p-7 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#0B1F3A] text-sky-400 flex items-center justify-center mx-auto mb-3">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Create Passenger Account</h1>
          <p className="text-sm text-slate-500 mt-1">Register once to book flights, select seats, and manage e-tickets</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">First Name *</label>
            <input name="first_name" required value={form.first_name} onChange={handleChange} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Last Name *</label>
            <input name="last_name" required value={form.last_name} onChange={handleChange} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address *</label>
            <input type="email" name="email" required value={form.email} onChange={handleChange} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number *</label>
            <input name="phone" required value={form.phone} onChange={handleChange} placeholder="+91-98XXXXXXXX" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Password (min 6 chars) *</label>
            <input type="password" name="password" required minLength={6} value={form.password} onChange={handleChange} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
            <input name="city" value={form.city} onChange={handleChange} placeholder="Hyderabad" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Passport Number (Optional)</label>
            <input name="passport_number" value={form.passport_number} onChange={handleChange} placeholder="Z1234567" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
          </div>

          <div className="sm:col-span-2 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#0B1F3A] hover:bg-[#132F54] text-white font-semibold text-sm shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Creating Account...' : 'Create Passenger Account'}
            </button>
          </div>
        </form>

        <p className="text-center text-sm text-slate-500 mt-5">
          Already registered?{' '}
          <Link to="/login" className="text-sky-600 font-semibold hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
