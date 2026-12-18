import { useMemo } from 'react';
import { formatCurrency } from '../utils/formatters';

export default function SeatMapSelector({
  seats = [],
  selectedIds = [],
  onToggleSeat,
  requiredCount = 1,
  filterCabin = ''
}) {
  const rows = useMemo(() => {
    const grouped = new Map();
    for (const s of seats) {
      if (!grouped.has(s.row_num)) grouped.set(s.row_num, []);
      grouped.get(s.row_num).push(s);
    }
    return Array.from(grouped.entries()).sort((a, b) => a[0] - b[0]);
  }, [seats]);

  const cabinBadge = (cabin) => {
    if (cabin === 'first') return 'bg-amber-100 text-amber-800 border-amber-300';
    if (cabin === 'business') return 'bg-indigo-100 text-indigo-800 border-indigo-300';
    return 'bg-sky-50 text-sky-800 border-sky-200';
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 mb-5">
        <div>
          <h3 className="font-heading text-base font-bold text-[#0B1F3A]">Interactive Cabin Seat Map</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Select {requiredCount} seat{requiredCount > 1 ? 's' : ''}. Currently selected: {selectedIds.length}/{requiredCount}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-4 rounded bg-emerald-50 border-2 border-emerald-400 inline-block" /> Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-4 rounded bg-[#0B1F3A] border-2 border-amber-400 inline-block" /> Selected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-4 rounded bg-slate-200 border border-slate-300 inline-block" /> Occupied
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-4 rounded bg-rose-100 border border-rose-300 inline-block" /> Blocked
          </span>
        </div>
      </div>

      {/* Nose Cone Visual */}
      <div className="max-w-md mx-auto">
        <div className="w-36 h-10 mx-auto rounded-t-full bg-gradient-to-b from-slate-200 to-slate-100 border border-b-0 border-slate-200 flex items-center justify-center text-[10px] font-bold tracking-widest text-slate-500 uppercase">
          Flight Deck
        </div>

        <div className="border-x-2 border-b-2 border-slate-200 rounded-b-3xl bg-slate-50/60 p-4 space-y-2.5">
          {rows.map(([rowNum, rowSeats], idx) => {
            const cabin = rowSeats[0]?.cabin_class;
            const prevCabin = idx > 0 ? rows[idx - 1][1][0]?.cabin_class : null;
            const showCabinHeader = idx === 0 || cabin !== prevCabin;

            const leftSeats = rowSeats.filter((s) => ['A', 'B', 'C'].includes(s.col_letter));
            const rightSeats = rowSeats.filter((s) => ['D', 'E', 'F'].includes(s.col_letter));

            const renderSeat = (seat) => {
              const isSelected = selectedIds.includes(seat.inventory_id);
              const isAvailable = seat.status === 'available';
              const cabinMismatch = filterCabin && seat.cabin_class !== filterCabin;
              const disabled = !isAvailable || cabinMismatch;

              let cls =
                'w-10 h-10 rounded-lg text-xs font-bold flex flex-col items-center justify-center transition-all border ';
              if (isSelected) {
                cls += 'bg-[#0B1F3A] text-white border-amber-400 ring-2 ring-amber-300 scale-105 cursor-pointer';
              } else if (seat.status === 'reserved' || seat.status === 'locked') {
                cls += 'bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed';
              } else if (seat.status === 'blocked') {
                cls += 'bg-rose-50 text-rose-400 border-rose-200 cursor-not-allowed';
              } else if (cabinMismatch) {
                cls += 'bg-slate-100 text-slate-400 border-slate-200 opacity-50 cursor-not-allowed';
              } else {
                cls += 'bg-white text-slate-800 border-emerald-400 hover:bg-emerald-50 hover:border-emerald-600 cursor-pointer shadow-xs';
              }

              return (
                <button
                  key={seat.inventory_id}
                  type="button"
                  disabled={disabled && !isSelected}
                  onClick={() => onToggleSeat(seat)}
                  title={`${seat.seat_number} (${seat.cabin_class}, ${seat.seat_type}) - ${formatCurrency(seat.seat_price)} - ${seat.status}`}
                  className={cls}
                >
                  <span>{seat.seat_number}</span>
                  <span className="text-[8px] font-normal opacity-75">
                    {seat.seat_type[0].toUpperCase()}
                  </span>
                </button>
              );
            };

            return (
              <div key={rowNum}>
                {showCabinHeader && (
                  <div className="flex items-center justify-between my-2 pt-1">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${cabinBadge(cabin)}`}>
                      {cabin} Class
                    </span>
                    {rowSeats[0]?.is_exit_row ? (
                      <span className="text-[10px] font-semibold text-amber-600 uppercase">Exit Row</span>
                    ) : null}
                  </div>
                )}

                <div className="flex items-center justify-center gap-4">
                  <div className="flex items-center gap-1.5 min-w-[132px] justify-end">
                    {leftSeats.map(renderSeat)}
                  </div>
                  <div className="w-6 text-center text-[11px] font-mono-code font-semibold text-slate-400">
                    {rowNum}
                  </div>
                  <div className="flex items-center gap-1.5 min-w-[132px] justify-start">
                    {rightSeats.map(renderSeat)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
