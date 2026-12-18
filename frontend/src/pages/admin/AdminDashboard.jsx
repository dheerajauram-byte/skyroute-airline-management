import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Plane, CalendarCheck, CheckCircle2, XCircle, IndianRupee, Armchair, Activity
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts';
import { adminApi } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

const PIE_COLORS = ['#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#6366F1'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .getDashboard()
      .then((res) => setData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Calculating live MySQL analytics..." />;
  if (!data) return <div className="p-6 text-rose-600">Unable to load admin analytics.</div>;

  const { kpis, charts, recent_bookings, recent_payments, upcoming_flights } = data;

  const kpiCards = [
    { label: 'Total Passengers', value: kpis.total_passengers, icon: Users, cls: 'text-sky-600 bg-sky-50' },
    { label: 'Total Flights', value: kpis.total_flights, icon: Plane, cls: 'text-indigo-600 bg-indigo-50' },
    { label: 'Active Flights', value: kpis.active_flights, icon: Activity, cls: 'text-emerald-600 bg-emerald-50' },
    { label: 'Total Bookings', value: kpis.total_bookings, icon: CalendarCheck, cls: 'text-[#0B1F3A] bg-slate-100' },
    { label: 'Confirmed Bookings', value: kpis.confirmed_bookings, icon: CheckCircle2, cls: 'text-emerald-600 bg-emerald-50' },
    { label: 'Cancelled Bookings', value: kpis.cancelled_bookings, icon: XCircle, cls: 'text-rose-600 bg-rose-50' },
    { label: 'Simulated Revenue', value: formatCurrency(kpis.total_revenue), icon: IndianRupee, cls: 'text-amber-600 bg-amber-50' },
    { label: 'Available Seats', value: kpis.available_seats, icon: Armchair, cls: 'text-cyan-600 bg-cyan-50' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">Admin Operations Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">All KPIs and charts computed live from MySQL 8.0 queries &amp; views.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/flights" className="px-3.5 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold">
            + Schedule Flight
          </Link>
          <Link to="/admin/reports" className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold">
            View Reports
          </Link>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-500">{c.label}</p>
                <p className="text-xl font-heading font-extrabold text-[#0B1F3A] mt-1">{c.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.cls}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* 6 Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="font-heading font-bold text-sm text-[#0B1F3A] mb-4">Monthly Booking Trends</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.monthly_trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month_label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="bookings" name="Total Bookings" stroke="#0B1F3A" strokeWidth={2.5} />
                <Line type="monotone" dataKey="confirmed" name="Confirmed" stroke="#10B981" strokeWidth={2} />
                <Line type="monotone" dataKey="cancelled" name="Cancelled" stroke="#EF4444" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="font-heading font-bold text-sm text-[#0B1F3A] mb-4">Monthly Revenue Trends (INR)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.monthly_trends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month_label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatCurrency(val)} />
                <Bar dataKey="revenue" name="Revenue" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="font-heading font-bold text-sm text-[#0B1F3A] mb-4">Popular Destinations</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.popular_destinations}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="iata_code" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="bookings_count" name="Bookings" fill="#0B1F3A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="font-heading font-bold text-sm text-[#0B1F3A] mb-4">Airline-Wise Bookings</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.airline_bookings}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="iata_code" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="bookings_count" name="Bookings" fill="#D4AF37" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="font-heading font-bold text-sm text-[#0B1F3A] mb-4">Top Flight Occupancy (%)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.flight_occupancy}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="flight_number" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="occupancy_rate_pct" name="Occupancy %" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h3 className="font-heading font-bold text-sm text-[#0B1F3A] mb-4">Booking Status Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={charts.booking_status_distribution} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label>
                  {charts.booking_status_distribution.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Flight Status Overview Strip */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h3 className="font-heading font-bold text-sm text-[#0B1F3A] mb-3">Flight Status Overview</h3>
        <div className="flex flex-wrap gap-3">
          {charts.flight_status_overview.map((s) => (
            <div key={s.status} className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5 text-xs">
              <StatusBadge status={s.status} />
              <span className="font-bold text-[#0B1F3A]">{s.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-heading font-bold text-sm text-[#0B1F3A]">Recent Bookings</h3>
            <Link to="/admin/bookings" className="text-xs text-sky-600 font-semibold hover:underline">Manage</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-2 pr-3">PNR</th>
                  <th className="py-2 pr-3">Passenger</th>
                  <th className="py-2 pr-3">Flight</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent_bookings.map((b) => (
                  <tr key={b.booking_id}>
                    <td className="py-2.5 pr-3 font-mono-code font-bold text-[#0B1F3A]">{b.pnr}</td>
                    <td className="py-2.5 pr-3">{b.account_holder_name}</td>
                    <td className="py-2.5 pr-3">{b.flight_number} ({b.source_code}-{b.destination_code})</td>
                    <td className="py-2.5 pr-3 font-semibold">{formatCurrency(b.total_amount)}</td>
                    <td className="py-2.5"><StatusBadge status={b.booking_status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-heading font-bold text-sm text-[#0B1F3A]">Recent Simulated Payments</h3>
            <Link to="/admin/payments" className="text-xs text-sky-600 font-semibold hover:underline">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-2 pr-3">Reference</th>
                  <th className="py-2 pr-3">PNR</th>
                  <th className="py-2 pr-3">Method</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent_payments.map((p) => (
                  <tr key={p.payment_id}>
                    <td className="py-2.5 pr-3 font-mono-code font-semibold">{p.transaction_ref}</td>
                    <td className="py-2.5 pr-3 font-mono-code">{p.pnr}</td>
                    <td className="py-2.5 pr-3">{p.payment_method}</td>
                    <td className="py-2.5 pr-3 font-semibold">{formatCurrency(p.amount)}</td>
                    <td className="py-2.5"><StatusBadge status={p.payment_status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Upcoming Flights */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h3 className="font-heading font-bold text-sm text-[#0B1F3A] mb-3">Upcoming Scheduled Flights</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="py-2 pr-3">Flight</th>
                <th className="py-2 pr-3">Airline</th>
                <th className="py-2 pr-3">Route</th>
                <th className="py-2 pr-3">Departure</th>
                <th className="py-2 pr-3">Available Seats</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {upcoming_flights.map((f) => (
                <tr key={f.flight_id}>
                  <td className="py-2.5 pr-3 font-mono-code font-bold text-[#0B1F3A]">{f.flight_number}</td>
                  <td className="py-2.5 pr-3">{f.airline_name}</td>
                  <td className="py-2.5 pr-3">{f.source_code} &rarr; {f.destination_code}</td>
                  <td className="py-2.5 pr-3">{formatDateTime(f.departure_time)}</td>
                  <td className="py-2.5 pr-3 font-semibold">{f.available_seats} / {f.total_inventory_seats}</td>
                  <td className="py-2.5"><StatusBadge status={f.flight_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
