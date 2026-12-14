import React from 'react';
const SeatMap = ({ seats, selectedSeats, onSeatClick, layout = '2x2', maxSelectable = 6, }) => {
    const columns = layout === '2x2' ? 4 : 3;
    const leftCols = layout === '2x2' ? 2 : 2;
    const rightCols = layout === '2x2' ? 2 : 1;
    // Build grid from seats
    const maxRow = Math.max(...seats.map((s) => s.row), 0);
    const grid = [];
    for (let r = 1; r <= maxRow; r++) {
        const row = [];
        for (let c = 1; c <= columns; c++) {
            const seat = seats.find((s) => s.row === r && s.column === c);
            row.push(seat || null);
        }
        grid.push(row);
    }
    const getSeatColor = (seat) => {
        if (selectedSeats.includes(seat.seatNumber)) {
            return 'bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-warm border-orange-400 scale-105';
        }
        switch (seat.status) {
            case 'booked':
                return 'bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed';
            case 'blocked':
                return 'bg-gray-300 text-gray-500 border-gray-400 cursor-not-allowed';
            case 'ladies-only':
                return 'bg-pink-100 text-pink-600 border-pink-300 hover:bg-pink-200 cursor-pointer';
            default:
                return 'bg-green-100 text-green-700 border-green-300 hover:bg-green-200 cursor-pointer';
        }
    };
    const handleClick = (seat) => {
        if (seat.status === 'booked' || seat.status === 'blocked')
            return;
        if (!selectedSeats.includes(seat.seatNumber) &&
            selectedSeats.length >= maxSelectable)
            return;
        onSeatClick(seat.seatNumber);
    };
    return (<div className="bg-white rounded-2xl border-2 border-orange-200 p-6 relative">
      {/* Driver area */}
      <div className="flex justify-end mb-4 pb-4 border-b-2 border-dashed border-orange-200">
        <div className="w-10 h-10 rounded-lg bg-gray-200 border-2 border-gray-300 flex items-center justify-center">
          <span className="text-[10px] font-bold text-gray-500">🚌</span>
        </div>
      </div>

      {/* Seat Grid */}
      <div className="space-y-2">
        {grid.map((row, rIdx) => (<div key={rIdx} className="flex items-center justify-center gap-1">
            {/* Left section */}
            <div className="flex gap-1">
              {row.slice(0, leftCols).map((seat, cIdx) => seat ? (<button key={cIdx} onClick={() => handleClick(seat)} disabled={seat.status === 'booked' || seat.status === 'blocked'} className={`w-10 h-10 rounded-lg border-2 text-xs font-bold transition-all duration-200 ${getSeatColor(seat)}`} title={`Seat ${seat.seatNumber} - ₹${seat.price}`}>
                    {seat.seatNumber}
                  </button>) : (<div key={cIdx} className="w-10 h-10"/>))}
            </div>

            {/* Aisle */}
            <div className="w-8"/>

            {/* Right section */}
            <div className="flex gap-1">
              {row.slice(leftCols, leftCols + rightCols).map((seat, cIdx) => seat ? (<button key={cIdx} onClick={() => handleClick(seat)} disabled={seat.status === 'booked' || seat.status === 'blocked'} className={`w-10 h-10 rounded-lg border-2 text-xs font-bold transition-all duration-200 ${getSeatColor(seat)}`} title={`Seat ${seat.seatNumber} - ₹${seat.price}`}>
                    {seat.seatNumber}
                  </button>) : (<div key={cIdx} className="w-10 h-10"/>))}
            </div>
          </div>))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t-2 border-dashed border-orange-200">
        <LegendItem color="bg-green-100 border-green-300" label="Available"/>
        <LegendItem color="bg-gradient-to-br from-orange-500 to-amber-500 border-orange-400" label="Selected"/>
        <LegendItem color="bg-gray-200 border-gray-300" label="Booked"/>
        <LegendItem color="bg-pink-100 border-pink-300" label="Ladies Only"/>
      </div>
    </div>);
};
const LegendItem = ({ color, label }) => (<div className="flex items-center gap-2">
    <div className={`w-5 h-5 rounded border-2 ${color}`}/>
    <span className="text-xs text-gray-600 font-medium">{label}</span>
  </div>);
export default SeatMap;
