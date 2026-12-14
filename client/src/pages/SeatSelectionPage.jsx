import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { Bus, ArrowLeft, ShieldCheck, Check, AlertTriangle, ArrowRight, Radio } from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { getLocalDateString, isTripDeparted } from '../utils/dateUtils';
const SeatSelectionPage = () => {
    const { id: tripId } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const originOrder = searchParams.get('originOrder') || '1';
    const destOrder = searchParams.get('destOrder') || '2';
    const originStopId = searchParams.get('originStopId') || '';
    const destStopId = searchParams.get('destStopId') || '';
    const originName = searchParams.get('originName') || 'Boarding Point';
    const destName = searchParams.get('destName') || 'Dropping Point';
    const fare = Number(searchParams.get('fare')) || 250;
    const date = searchParams.get('date') || getLocalDateString();
    const [loading, setLoading] = useState(true);
    const [trip, setTrip] = useState(null);
    const [seats, setSeats] = useState([]);
    const [selectedSeatIds, setSelectedSeatIds] = useState([]);
    const [selectedSeatNumbers, setSelectedSeatNumbers] = useState([]);
    const [error, setError] = useState(null);
    useEffect(() => {
        loadTripAndSeats();
    }, [tripId, originOrder, destOrder]);
    const loadTripAndSeats = async () => {
        if (!tripId)
            return;
        setLoading(true);
        setError(null);
        try {
            // 1. Fetch trip details
            const tripRes = await api.get(`/trips/${tripId}`);
            setTrip(tripRes.data.trip);
            // 2. Fetch segment-based seat availability
            const seatsRes = await api.get(`/trips/${tripId}/seats`, {
                params: {
                    originOrder,
                    destOrder,
                    originStopId: originStopId || undefined,
                    destStopId: destStopId || undefined,
                },
            });
            if (seatsRes.data?.seats) {
                const normalised = seatsRes.data.seats.map((item, idx) => {
                    const s = item.seat || item;
                    const id = s.id || item.seatId || `seat-${idx + 1}`;
                    const num = s.seatNumber || item.seatNumber || `${idx + 1}`;
                    const isAvail = item.available !== undefined ? item.available : (item.status === 'available');
                    return {
                        id,
                        seatId: id,
                        seatNumber: num,
                        available: isAvail,
                        type: s.type || 'seater',
                        deck: s.deck || 'lower'
                    };
                });
                setSeats(normalised);
            }
        }
        catch (err) {
            setError(err.response?.data?.error || 'Failed to load seat layout.');
        }
        finally {
            setLoading(false);
        }
    };
    const originDepTime = trip?.tripStopTimes?.find((t) => t.stopId === originStopId || t.order === Number(originOrder))?.departureTime || trip?.departureTime || '00:00';
    const isDeparted = isTripDeparted(date, originDepTime);

    const handleSeatClick = (seat) => {
        if (isDeparted) {
            alert('Booking is closed because this bus has already departed.');
            return;
        }
        const sId = seat.seatId || seat.id;
        const sNum = seat.seatNumber || seat.id;
        if (!seat.available)
            return;
        if (selectedSeatIds.includes(sId)) {
            setSelectedSeatIds((prev) => prev.filter((id) => id !== sId));
            setSelectedSeatNumbers((prev) => prev.filter((num) => num !== sNum));
        }
        else {
            if (selectedSeatIds.length >= 6) {
                alert('You can select a maximum of 6 seats per booking.');
                return;
            }
            setSelectedSeatIds((prev) => [...prev, sId]);
            setSelectedSeatNumbers((prev) => [...prev, sNum]);
        }
    };
    const handleProceedToBooking = () => {
        if (isDeparted) {
            alert('Cannot proceed: this bus has already departed.');
            return;
        }
        if (selectedSeatIds.length === 0)
            return;
        const params = new URLSearchParams({
            tripId: tripId || '',
            originOrder,
            destOrder,
            originStopId: originStopId || trip?.tripStopTimes?.find((t) => t.order === Number(originOrder))?.stopId || '',
            destStopId: destStopId || trip?.tripStopTimes?.find((t) => t.order === Number(destOrder))?.stopId || '',
            originName,
            destName,
            fare: fare.toString(),
            date,
            seatIds: selectedSeatIds.join(','),
            seatNumbers: selectedSeatNumbers.join(','),
        });
        navigate(`/booking?${params.toString()}`);
    };
    return (<div className="min-h-screen bg-amber-50/40 pb-20">
      {/* ── Top Bar ── */}
      <div className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-600 py-6 text-white shadow-warm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-xs text-amber-200 hover:text-white font-semibold mb-3 transition-colors">
            <ArrowLeft size={16}/>
            <span>Back to Search Results</span>
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs uppercase font-bold tracking-wider text-amber-200">
                Segment-Based Seat Reservation
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                {originName} <span className="text-amber-300">→</span> {destName}
              </h1>
              <p className="text-xs text-amber-100 mt-1">
                Segment: Stop #{originOrder} to Stop #{destOrder} • Date: {date}
              </p>
            </div>

            <div className="bg-white/15 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/20 text-right">
              <div className="text-[11px] text-amber-100 font-medium">Segment Fare Per Seat</div>
              <div className="text-2xl font-black text-amber-300">₹{fare}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8">
        {isDeparted && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm animate-in fade-in duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-200 flex items-center justify-center text-amber-800 shrink-0">
                <Radio size={20} className="text-amber-700 animate-pulse" />
              </div>
              <div>
                <h4 className="font-extrabold text-stone-900 text-sm">
                  Bus Departed from {originName} at {originDepTime} • Booking Closed
                </h4>
                <p className="text-xs text-stone-600 mt-0.5">
                  This service is currently en route. Seat booking is closed, but you can follow its live corridor tracking.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/track/${tripId}`)}
              className="px-4 py-2 bg-stone-900 hover:bg-black text-white text-xs font-bold rounded-xl shadow flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <Radio size={14} className="text-emerald-400" />
              <span>Track Live Bus</span>
            </button>
          </div>
        )}
        {loading ? (<div className="bg-white rounded-3xl p-16 text-center border border-amber-200 shadow-sm">
            <LoadingSpinner size="lg" message="Computing segment-based seat inventory [i, j)..."/>
          </div>) : error ? (<div className="bg-white rounded-3xl p-8 border border-red-200 text-center space-y-4">
            <AlertTriangle size={36} className="mx-auto text-red-500"/>
            <h3 className="text-lg font-bold text-stone-900">{error}</h3>
            <button onClick={() => navigate('/search')} className="px-5 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-bold shadow-warm">
              Return to Search
            </button>
          </div>) : (<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* ── Left 2 Columns: Bus Seat Grid ── */}
            <div className="lg:col-span-2 space-y-6">
              {/* Legend */}
              <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-sm flex flex-wrap items-center justify-around gap-4 text-xs font-semibold">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-emerald-50 border-2 border-emerald-400"/>
                  <span className="text-stone-700">Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 border-2 border-orange-600 shadow-sm"/>
                  <span className="text-stone-700">Selected</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-stone-200 border-2 border-stone-300"/>
                  <span className="text-stone-400">Booked on Segment</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-amber-100 border-2 border-amber-400"/>
                  <span className="text-amber-800">Held (10m)</span>
                </div>
              </div>

              {/* Physical Bus Layout Container */}
              <div className="bg-white rounded-3xl p-8 border border-amber-200/80 shadow-warm-lg">
                <div className="flex items-center justify-between pb-6 mb-6 border-b border-stone-100">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-amber-100 rounded-2xl text-amber-800">
                      <Bus size={24}/>
                    </div>
                    <div>
                      <h3 className="font-extrabold text-stone-900">
                        {trip?.bus?.name || 'Deluxe Bus'} ({trip?.bus?.type || '2x2 Seater'})
                      </h3>
                      <p className="text-xs text-stone-500">
                        Front Cabin / Driver Side (Upper)
                      </p>
                    </div>
                  </div>

                  {/* Steering Wheel Representation */}
                  <div className="w-12 h-12 rounded-full border-4 border-stone-400 flex items-center justify-center text-xs font-bold text-stone-500">
                    ⎈
                  </div>
                </div>

                {/* 2x2 Grid of Seats */}
                <div className="space-y-4 max-w-sm mx-auto py-4">
                  {Array.from({ length: Math.ceil(seats.length / 4) }).map((_, rowIndex) => {
                const rowSeats = seats.slice(rowIndex * 4, rowIndex * 4 + 4);
                return (<div key={rowIndex} className="flex items-center justify-between gap-4">
                        {/* Left pair (window + aisle) */}
                        <div className="flex items-center gap-2.5">
                          {rowSeats.slice(0, 2).map((seat) => renderSeatButton(seat))}
                        </div>

                        {/* Walking Aisle */}
                        <div className="text-[10px] text-stone-300 font-bold uppercase tracking-wider px-2">
                          Aisle
                        </div>

                        {/* Right pair (aisle + window) */}
                        <div className="flex items-center gap-2.5">
                          {rowSeats.slice(2, 4).map((seat) => renderSeatButton(seat))}
                        </div>
                      </div>);
            })}
                </div>

                <div className="mt-8 pt-4 border-t border-stone-100 text-center text-xs text-stone-400">
                  Rear of Bus • Emergency Exit
                </div>
              </div>
            </div>

            {/* ── Right Column: Segment Booking Summary ── */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-3xl p-6 border border-amber-200/80 shadow-warm space-y-6 sticky top-24">
                <h3 className="text-lg font-black text-stone-900 pb-3 border-b border-stone-100">
                  Fare Summary
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-stone-600">
                    <span>Segment:</span>
                    <span className="font-semibold text-stone-800">
                      Stop {originOrder} → Stop {destOrder}
                    </span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Selected Seats:</span>
                    <span className="font-bold text-orange-600">
                      {selectedSeatNumbers.length > 0 ? selectedSeatNumbers.join(', ') : 'None'}
                    </span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Base Fare / Seat:</span>
                    <span className="font-semibold text-stone-800">₹{fare}</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>GST & Platform Fee:</span>
                    <span className="font-semibold text-emerald-600">₹0 (Waived)</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-200 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-stone-400 font-medium">Total Payable</div>
                    <div className="text-3xl font-black text-orange-600">
                      ₹{selectedSeatIds.length * fare}
                    </div>
                  </div>
                  <span className="text-xs text-stone-400">
                    ({selectedSeatIds.length} {selectedSeatIds.length === 1 ? 'seat' : 'seats'})
                  </span>
                </div>

                {/* Constraint info callout */}
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/60 text-xs text-amber-900 leading-relaxed space-y-1">
                  <div className="font-bold flex items-center gap-1 text-amber-800">
                    <ShieldCheck size={14}/>
                    <span>Interval Lock Guarantee</span>
                  </div>
                  <p>
                    Once confirmed, these seats remain available for other passengers travelling strictly before Stop #{originOrder} or after Stop #{destOrder}.
                  </p>
                </div>

                <button
                  disabled={isDeparted || selectedSeatIds.length === 0}
                  onClick={handleProceedToBooking}
                  className={`w-full py-4 rounded-xl font-bold text-sm shadow-warm transition-all flex items-center justify-center gap-2 ${
                    !isDeparted && selectedSeatIds.length > 0
                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white cursor-pointer'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  <span>{isDeparted ? 'Booking Closed (Bus Departed)' : 'Continue to Passenger Details'}</span>
                  <ArrowRight size={16}/>
                </button>
              </div>
            </div>
          </div>)}
      </div>
    </div>);
    function renderSeatButton(seat) {
        const sId = seat.seatId || seat.id;
        const sNum = seat.seatNumber || sId;
        const isSelected = selectedSeatIds.includes(sId);
        if (!seat.available) {
            return (<div key={sId} className="w-12 h-12 rounded-xl bg-stone-200 border-2 border-stone-300 flex flex-col items-center justify-center text-stone-400 cursor-not-allowed select-none" title={`Seat ${sNum} is booked for segment [${originOrder}, ${destOrder})`}>
          <span className="text-xs font-bold">{sNum}</span>
          <span className="text-[8px] uppercase">Lock</span>
        </div>);
        }
        if (isSelected) {
            return (<button key={sId} type="button" onClick={() => handleSeatClick(seat)} className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 border-2 border-orange-600 text-white font-black flex flex-col items-center justify-center shadow-warm scale-105 transition-transform">
          <span className="text-xs">{sNum}</span>
          <Check size={12}/>
        </button>);
        }
        return (<button key={sId} type="button" onClick={() => handleSeatClick(seat)} className="w-12 h-12 rounded-xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-400 text-emerald-800 font-bold flex flex-col items-center justify-center transition-all hover:scale-105">
        <span className="text-xs">{sNum}</span>
        <span className="text-[8px] text-emerald-600 font-normal">₹{fare}</span>
      </button>);
    }
};
export default SeatSelectionPage;
