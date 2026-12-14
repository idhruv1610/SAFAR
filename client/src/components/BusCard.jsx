import React from 'react';
import { Clock, MapPin, Star, Wifi, Zap, Droplets, Tv, UtensilsCrossed, Plug, Armchair, } from 'lucide-react';
const amenityIcons = {
    wifi: <Wifi size={14}/>,
    ac: <Zap size={14}/>,
    'water-bottle': <Droplets size={14}/>,
    tv: <Tv size={14}/>,
    snacks: <UtensilsCrossed size={14}/>,
    charging: <Plug size={14}/>,
    blanket: <Armchair size={14}/>,
};
function formatTime(dateStr) {
    return new Date(dateStr).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
}
function formatDuration(minutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
}
const BusCard = ({ trip, onViewSeats }) => {
    const bus = trip.bus;
    const busName = typeof bus === 'object' ? bus.name : 'Bus';
    const busType = typeof bus === 'object' ? bus.busType : '';
    const amenities = typeof bus === 'object' ? bus.amenities || [] : [];
    const rating = typeof bus === 'object' ? bus.rating : undefined;
    const reviewCount = typeof bus === 'object' ? bus.reviewCount : 0;
    return (<div className="card p-5 hover:shadow-warm-lg transition-all duration-300 animate-fade-in">
      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        {/* Operator & Bus Info */}
        <div className="lg:w-48 shrink-0">
          <h3 className="font-bold text-gray-900 text-lg">{busName}</h3>
          <p className="text-sm text-gray-500 capitalize mt-0.5">
            {busType.replace(/-/g, ' ')}
          </p>
          {rating && (<div className="flex items-center gap-1 mt-2">
              <div className="flex items-center gap-0.5 bg-green-600 text-white text-xs font-bold px-1.5 py-0.5 rounded">
                <Star size={10} fill="currentColor"/>
                {rating.toFixed(1)}
              </div>
              <span className="text-xs text-gray-400">{reviewCount} reviews</span>
            </div>)}
        </div>

        {/* Time & Route */}
        <div className="flex-1 flex items-center gap-4">
          <div className="text-center">
            <p className="text-xl font-bold text-gray-900">{formatTime(trip.departureTime)}</p>
            <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
              <MapPin size={10}/>
              {typeof trip.route === 'object' && typeof trip.route.origin === 'object'
            ? trip.route.origin.city
            : 'Origin'}
            </p>
          </div>

          <div className="flex-1 flex flex-col items-center">
            <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
              <Clock size={10}/>
              {formatDuration(trip.duration)}
            </span>
            <div className="w-full flex items-center gap-1 my-1.5">
              <div className="h-2 w-2 rounded-full bg-orange-400"/>
              <div className="flex-1 h-[2px] bg-gradient-to-r from-orange-400 to-amber-400"/>
              <div className="h-2 w-2 rounded-full bg-amber-400"/>
            </div>
            <span className="text-xs text-gray-400">
              {trip.stops?.length ? `${trip.stops.length} stops` : 'Non-stop'}
            </span>
          </div>

          <div className="text-center">
            <p className="text-xl font-bold text-gray-900">{formatTime(trip.arrivalTime)}</p>
            <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
              <MapPin size={10}/>
              {typeof trip.route === 'object' && typeof trip.route.destination === 'object'
            ? trip.route.destination.city
            : 'Destination'}
            </p>
          </div>
        </div>

        {/* Amenities */}
        <div className="lg:w-36 flex flex-wrap gap-1.5">
          {amenities.slice(0, 5).map((a) => (<span key={a} className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-full border border-gray-100" title={a}>
              {amenityIcons[a.toLowerCase()] || null}
              <span className="capitalize">{a}</span>
            </span>))}
        </div>

        {/* Price & Action */}
        <div className="lg:w-40 flex flex-row lg:flex-col items-center lg:items-end justify-between gap-2">
          <div className="text-right">
            <p className="text-2xl font-bold text-orange-600">₹{trip.baseFare}</p>
            <p className="text-xs text-gray-400">per seat</p>
          </div>
          <div className="text-right">
            <p className={`text-sm font-semibold ${trip.availableSeats <= 5 ? 'text-red-500' : 'text-green-600'}`}>
              {trip.availableSeats} seats left
            </p>
            <button onClick={() => onViewSeats(trip._id)} className="mt-2 btn-primary text-sm py-2 px-5">
              View Seats
            </button>
          </div>
        </div>
      </div>
    </div>);
};
export default BusCard;
