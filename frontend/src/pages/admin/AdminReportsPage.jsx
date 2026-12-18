import { useState, useEffect } from 'react';
import { Download } from 'lucide-react';
import { adminApi } from '../../services/api';
import { formatCurrency } from '../../utils/formatters';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminReportsPage() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getReports().then((r) => setReports(r.data.data)).finally(() => setLoading(false));
  }, []);

  const exportCsv = () => {
    if (!reports?.flight_revenue) return;
    const headers = ['Flight', 'Airline', 'Route', 'Reserved', 'Capacity', 'Occupancy%', 'Bookings', 'NetRevenue'];
    const rows = reports.flight_revenue.map((f) => [
      f.flight_number,
      f.airline_name,
      `${f.source_code}-${f.destination_code}`,
      f.reserved_seats,
      f.total_capacity,
      f.occupancy_rate_pct,
      f.total_bookings,
      f.net_revenue
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skyroute-flight-revenue-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner label="Generating MySQL DBMS analytical reports..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#0B1F3A]">DBMS Analytical Reports</h1>
          <p className="text-sm text-slate-500 mt-0.5">Aggregated via <span className="font-mono-code">flight_revenue_view</span>, multi-table JOINs, and GROUP BY queries.</p>
        </div>
        <button onClick={exportCsv} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold cursor-pointer">
          <Download className="w-4 h-4 text-amber-400" /> Export Flight Revenue CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="font-heading text-base font-bold text-[#0B1F3A] mb-3">Flight Revenue &amp; Occupancy Report</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left uppercase text-slate-500">
                <th className="py-2.5 px-3">Flight</th>
                <th className="py-2.5 px-3">Airline</th>
                <th className="py-2.5 px-3">Route</th>
                <th className="py-2.5 px-3">Occupancy</th>
                <th className="py-2.5 px-3">Gross Rev</th>
                <th className="py-2.5 px-3">Refunded</th>
                <th className="py-2.5 px-3 text-right">Net Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports?.flight_revenue?.map((f) => (
                <tr key={f.flight_id}>
                  <td className="py-2.5 px-3 font-mono-code font-bold text-[#0B1F3A]">{f.flight_number}</td>
                  <td className="py-2.5 px-3">{f.airline_name}</td>
                  <td className="py-2.5 px-3">{f.source_code} &rarr; {f.destination_code}</td>
                  <td className="py-2.5 px-3">{f.reserved_seats}/{f.total_capacity} ({f.occupancy_rate_pct}%)</td>
                  <td className="py-2.5 px-3">{formatCurrency(f.gross_revenue)}</td>
                  <td className="py-2.5 px-3 text-rose-600">{formatCurrency(f.total_refunded)}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-emerald-700">{formatCurrency(f.net_revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="font-heading text-base font-bold text-[#0B1F3A] mb-3">Route Performance</h2>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500 uppercase">
                <th className="py-2">Corridor</th>
                <th className="py-2">Flights</th>
                <th className="py-2">Bookings</th>
                <th className="py-2 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports?.route_performance?.map((r, i) => (
                <tr key={i}>
                  <td className="py-2.5 font-semibold">{r.corridor} <span className="text-slate-400">({r.distance_km} km)</span></td>
                  <td className="py-2.5">{r.scheduled_flights}</td>
                  <td className="py-2.5">{r.total_bookings}</td>
                  <td className="py-2.5 text-right font-semibold">{formatCurrency(r.total_revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <h2 className="font-heading text-base font-bold text-[#0B1F3A] mb-3">Payment Method Breakdown</h2>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500 uppercase">
                <th className="py-2">Method</th>
                <th className="py-2">Status</th>
                <th className="py-2">Count</th>
                <th className="py-2 text-right">Volume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports?.payment_breakdown?.map((p, i) => (
                <tr key={i}>
                  <td className="py-2.5 font-semibold">{p.payment_method}</td>
                  <td className="py-2.5">{p.payment_status}</td>
                  <td className="py-2.5">{p.tx_count}</td>
                  <td className="py-2.5 text-right font-semibold">{formatCurrency(p.total_amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
