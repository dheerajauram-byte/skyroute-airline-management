import { QRCodeSVG } from 'qrcode.react';
import { jsPDF } from 'jspdf';
import { Plane, Download, Printer } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatCurrency, formatDateTime, formatDuration } from '../utils/formatters';

export default function TicketCard({ booking, passengers = [], qrReference }) {
  if (!booking) return null;

  const handleDownloadPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    doc.setFillColor(11, 31, 58);
    doc.rect(0, 0, 595, 92, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text('SKYROUTE AIRLINE E-TICKET', 40, 44);
    doc.setFontSize(10);
    doc.setTextColor(212, 175, 55);
    doc.text('SIMULATED ACADEMIC BOARDING PASS & ITINERARY RECEIPT', 40, 66);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(12);
    doc.text(`PNR: ${booking.pnr}`, 40, 130);
    doc.text(`Booking ID: #${booking.booking_id}`, 220, 130);
    doc.text(`Status: ${booking.booking_status}`, 400, 130);

    doc.setDrawColor(203, 213, 225);
    doc.line(40, 145, 555, 145);

    doc.setFontSize(14);
    doc.text(`${booking.airline_name} (${booking.flight_number})`, 40, 172);
    doc.setFontSize(11);
    doc.text(`Route: ${booking.source_city} (${booking.source_code})  ->  ${booking.destination_city} (${booking.destination_code})`, 40, 196);
    doc.text(`Departure: ${formatDateTime(booking.departure_time)}`, 40, 218);
    doc.text(`Arrival:   ${formatDateTime(booking.arrival_time)}`, 40, 238);
    doc.text(`Duration:  ${formatDuration(booking.duration_mins)} | Terminal: ${booking.terminal || 'T1'} | Gate: ${booking.gate_number || 'TBA'}`, 40, 258);
    doc.text(`Cabin:     ${String(booking.cabin_class).toUpperCase()}`, 40, 278);

    doc.line(40, 296, 555, 296);
    doc.setFontSize(12);
    doc.text('Passenger & Seat Assignments', 40, 320);

    let y = 342;
    passengers.forEach((p, idx) => {
      doc.setFontSize(10);
      doc.text(
        `${idx + 1}. ${p.full_name} (${p.gender}, Age ${p.age}) | ID: ${p.id_type} ${p.id_number} | Seat: ${p.seat_number || '-'}`,
        48,
        y
      );
      y += 20;
    });

    doc.line(40, y + 10, 555, y + 10);
    doc.setFontSize(11);
    doc.text(`Payment Status: ${booking.payment_status}`, 40, y + 34);
    doc.text(`Total Fare Paid: INR ${Number(booking.total_amount).toFixed(2)}`, 40, y + 54);
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`Verification Ref: ${qrReference || booking.pnr}`, 40, y + 84);
    doc.text('Note: Simulated electronic ticket generated for DBMS academic demonstration.', 40, y + 100);

    doc.save(`SkyRoute-Ticket-${booking.pnr}.pdf`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-3 no-print">
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
        >
          <Printer className="w-4 h-4" /> Print Ticket
        </button>
        <button
          onClick={handleDownloadPdf}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B1F3A] text-white hover:bg-[#132F54] text-sm font-semibold shadow-sm cursor-pointer"
        >
          <Download className="w-4 h-4 text-amber-400" /> Download PDF
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm print-only-ticket">
        {/* Boarding Pass Header */}
        <div className="bg-gradient-to-r from-[#0B1F3A] via-[#132F54] to-[#0B1F3A] px-6 py-5 text-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Plane className="w-5 h-5 text-amber-400 -rotate-12" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">
                Electronic Boarding Ticket
              </p>
              <h2 className="font-heading text-lg font-bold">
                {booking.airline_name} &bull; {booking.flight_number}
              </h2>
            </div>
          </div>

          <div className="text-right">
            <p className="text-[11px] text-sky-200 uppercase tracking-wider">PNR Reference</p>
            <p className="font-mono-code text-2xl font-bold tracking-wider text-amber-300">{booking.pnr}</p>
          </div>
        </div>

        {/* Route & QR Grid */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-4 gap-6 items-center border-b border-dashed border-slate-200">
          <div className="lg:col-span-3 space-y-5">
            <div className="grid grid-cols-3 items-center gap-4">
              <div>
                <p className="text-3xl font-heading font-extrabold text-[#0B1F3A]">{booking.source_code}</p>
                <p className="text-sm font-medium text-slate-700">{booking.source_city}</p>
                <p className="text-xs text-slate-500 mt-1">{formatDateTime(booking.departure_time)}</p>
              </div>

              <div className="text-center">
                <p className="text-xs font-semibold text-sky-600">{formatDuration(booking.duration_mins)}</p>
                <div className="my-2 flex items-center justify-center gap-2">
                  <span className="h-px flex-1 bg-slate-300" />
                  <Plane className="w-4 h-4 text-[#0B1F3A]" />
                  <span className="h-px flex-1 bg-slate-300" />
                </div>
                <p className="text-[11px] text-slate-500 uppercase font-semibold">Non-Stop</p>
              </div>

              <div className="text-right">
                <p className="text-3xl font-heading font-extrabold text-[#0B1F3A]">{booking.destination_code}</p>
                <p className="text-sm font-medium text-slate-700">{booking.destination_city}</p>
                <p className="text-xs text-slate-500 mt-1">{formatDateTime(booking.arrival_time)}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-slate-50 rounded-xl p-4 text-xs">
              <div>
                <span className="text-slate-400 block">Booking ID</span>
                <span className="font-semibold text-slate-800">#{booking.booking_id}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Cabin Class</span>
                <span className="font-semibold text-slate-800 capitalize">{booking.cabin_class}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Terminal / Gate</span>
                <span className="font-semibold text-slate-800">{booking.terminal || 'T1'} / {booking.gate_number || 'TBA'}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Booking Status</span>
                <div className="mt-0.5"><StatusBadge status={booking.booking_status} /></div>
              </div>
              <div>
                <span className="text-slate-400 block">Payment Status</span>
                <div className="mt-0.5"><StatusBadge status={booking.payment_status} /></div>
              </div>
            </div>
          </div>

          {/* Safe QR Code */}
          <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <QRCodeSVG
              value={qrReference || `SKYROUTE:${booking.pnr}:${booking.booking_id}`}
              size={128}
              level="M"
            />
            <p className="text-[10px] font-mono-code text-slate-500 mt-2 text-center">
              REF: {booking.pnr}-{booking.booking_id}
            </p>
          </div>
        </div>

        {/* Passenger Manifest */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-[#0B1F3A] uppercase tracking-wider">Passenger Manifest</h3>
            <span className="text-sm font-bold text-[#0B1F3A]">
              Total Fare: {formatCurrency(booking.total_amount)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">Passenger Name</th>
                  <th className="py-2 pr-4">Age / Gender</th>
                  <th className="py-2 pr-4">Document</th>
                  <th className="py-2 pr-4">Cabin</th>
                  <th className="py-2 text-right">Seat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {passengers.map((p) => (
                  <tr key={p.booking_passenger_id}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-800">{p.full_name}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{p.age} / {p.gender}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{p.id_type}: {p.id_number}</td>
                    <td className="py-2.5 pr-4 capitalize text-slate-600">{p.cabin_class || booking.cabin_class}</td>
                    <td className="py-2.5 text-right font-mono-code font-bold text-[#0B1F3A]">
                      {p.seat_number || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
