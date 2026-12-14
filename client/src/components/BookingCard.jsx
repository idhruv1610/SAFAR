import React from 'react';
import { Calendar, MapPin, Users } from 'lucide-react';
import StatusBadge from './StatusBadge';
function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}
function formatTime(dateStr) {
    return new Date(dateStr).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
}
const BookingCard = ({ booking, onViewTicket, onCancel, onTrack }) => {
    const trip = booking.trip;
    const origin = booking.originStop?.city || booking.originStop?.name || booking.originStopName || 
        (typeof trip === 'object' && trip?.route?.origin?.city) || 'Origin';
    const dest = booking.destStop?.city || booking.destStop?.name || booking.destStopName || 
        (typeof trip === 'object' && trip?.route?.destination?.city) || 'Destination';
    const departureTime = typeof trip === 'object' ? (trip.departureTime || '') : '';
    const tripId = (typeof trip === 'object' ? (trip.id || trip._id) : '') || booking.tripId || '';
    return (<div className="card p-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        {/* Route & Time */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <StatusBadge status={booking.status}/>
            <span className="text-xs text-gray-400">Ref: {booking.bookingRef}</span>
          </div>
          <div className="flex items-center gap-3 mt-3">
            <div>
              <p className="font-bold text-gray-900">{origin}</p>
              <p className="text-sm text-gray-500">{departureTime ? formatTime(departureTime) : ''}</p>
            </div>
            <div className="flex-1 flex items-center">
              <div className="h-[2px] flex-1 bg-gradient-to-r from-orange-400 to-amber-400"/>
              <MapPin size={14} className="text-amber-500 mx-1"/>
              <div className="h-[2px] flex-1 bg-gradient-to-r from-amber-400 to-orange-400"/>
            </div>
            <div>
              <p className="font-bold text-gray-900">{dest}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Calendar size={14}/>
              {departureTime ? formatDate(departureTime) : ''}
            </span>
            <span className="flex items-center gap-1">
              <Users size={14}/>
              {booking.passengers.length} passenger{booking.passengers.length > 1 ? 's' : ''}
            </span>
            <span className="flex items-center gap-1">
              Seats: {booking.seats.join(', ')}
            </span>
          </div>
        </div>

        {/* Price & Actions */}
        <div className="flex flex-col items-end gap-2">
          <p className="text-xl font-bold text-orange-600">₹{booking.totalFare}</p>
          <div className="flex gap-2 flex-wrap justify-end">
            {onViewTicket && (<button onClick={() => onViewTicket(booking)} className="btn-ghost text-xs py-1.5 px-3">
                View Ticket
              </button>)}
            {onTrack && booking.status === 'confirmed' && (<button onClick={() => onTrack(tripId)} className="btn-secondary text-xs py-1.5 px-3">
                Track Bus
              </button>)}
            {onCancel && booking.status === 'confirmed' && (<button onClick={() => onCancel(booking._id)} className="text-xs py-1.5 px-3 text-red-600 border-2 border-red-200 rounded-xl hover:bg-red-50 font-semibold transition-colors">
                Cancel
              </button>)}
          </div>
        </div>
      </div>
    </div>);
};
export default BookingCard;
