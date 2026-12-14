import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Bus, Filter, ArrowUpDown, Sparkles, ChevronRight, AlertCircle, Plug, Radio, Eye, Users, ShieldAlert, ChevronDown, ChevronUp, Accessibility, Check, Info, Flame, Volume2 } from 'lucide-react';
import api from '../services/api';
import SearchForm from '../components/SearchForm';
import LoadingSpinner from '../components/LoadingSpinner';
import { getLocalDateString, isTripDeparted } from '../utils/dateUtils';

const SearchResultsPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const originParam = searchParams.get('origin') || 'Delhi';
    const destParam = searchParams.get('destination') || 'Chandigarh';
    const dateParam = searchParams.get('date') || getLocalDateString();

    const [loading, setLoading] = useState(true);
    const [results, setResults] = useState([]);
    const [error, setError] = useState(null);

    // Filters & sorting
    const [selectedBusTypes, setSelectedBusTypes] = useState([]);
    const [selectedCrowdLevels, setSelectedCrowdLevels] = useState([]);
    const [filterWheelchair, setFilterWheelchair] = useState(false);
    const [filterStepFree, setFilterStepFree] = useState(false);
    const [filterShortWalk, setFilterShortWalk] = useState(false);
    const [maxPrice, setMaxPrice] = useState(1500);
    const [sortBy, setSortBy] = useState('time-asc');
    const [showDeparted, setShowDeparted] = useState(true);

    // Expanded card drawers
    const [expandedCrowdTripId, setExpandedCrowdTripId] = useState(null);
    const [expandedAccessTripId, setExpandedAccessTripId] = useState(null);

    useEffect(() => {
        fetchTrips();
    }, [originParam, destParam, dateParam]);

    const fetchTrips = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await api.get('/search', {
                params: {
                    origin: originParam,
                    destination: destParam,
                    date: dateParam,
                },
            });
            if (res.data?.trips) {
                setResults(res.data.trips);
            } else {
                setResults([]);
            }
        } catch (err) {
            console.warn('Search query error:', err);
            setError('Unable to load bus trips. Please check if the server is running.');
        } finally {
            setLoading(false);
        }
    };

    const handleViewSeats = (trip) => {
        const params = new URLSearchParams({
            tripId: trip.tripId,
            originOrder: trip.origin.order.toString(),
            destOrder: trip.destination.order.toString(),
            originStopId: trip.origin.stop.id,
            destStopId: trip.destination.stop.id,
            originName: trip.origin.stop.name,
            destName: trip.destination.stop.name,
            fare: trip.fare.toString(),
            date: trip.date,
        });
        navigate(`/trip/${trip.tripId}/seats?${params.toString()}`);
    };

    // Helper: determine whether a trip is departed
    const isDepartedTrip = (trip) => {
        if (typeof trip.isDeparted === 'boolean') return trip.isDeparted;
        return isTripDeparted(trip.date, trip.origin?.departure);
    };

    // Filter logic
    const filteredResults = results
        .filter((trip) => {
            const isDep = isDepartedTrip(trip);
            if (!showDeparted && isDep) {
                return false;
            }
            if (selectedBusTypes.length > 0 && !selectedBusTypes.includes(trip.busType.toLowerCase())) {
                return false;
            }
            if (selectedCrowdLevels.length > 0 && trip.crowd) {
                const cCat = (trip.crowd.crowdCategory || trip.crowd.crowdLevel || '').toLowerCase();
                if (!selectedCrowdLevels.map(x => x.toLowerCase()).includes(cCat)) {
                    return false;
                }
            }
            if (filterWheelchair && !trip.accessibility?.wheelchairAccessible) {
                return false;
            }
            if (filterStepFree && !trip.accessibility?.stepFree) {
                return false;
            }
            if (filterShortWalk && (trip.accessibility?.walkingDistanceMeters || 200) > 180) {
                return false;
            }
            if (trip.fare > maxPrice) {
                return false;
            }
            return true;
        })
        .sort((a, b) => {
            if (sortBy === 'time-asc') {
                return a.origin.departure.localeCompare(b.origin.departure);
            }
            if (sortBy === 'fare-asc') return a.fare - b.fare;
            if (sortBy === 'fare-desc') return b.fare - a.fare;
            return 0;
        });

    const departedCount = results.filter(isDepartedTrip).length;
    const activeCount = results.length - departedCount;

    const toggleBusType = (type) => {
        setSelectedBusTypes((prev) =>
            prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
        );
    };

    return (
        <div className="min-h-screen bg-amber-50/30 pb-16">
            {/* ── Top Bar with Search Form ── */}
            <div className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-600 py-6 text-white shadow-warm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h1 className="text-xl sm:text-2xl font-black mb-4 flex items-center gap-2">
                        <Bus size={24} />
                        <span>Search Bus Services & Live Tracking</span>
                    </h1>
                    <SearchForm
                        variant="compact"
                        initialValues={{
                            origin: originParam,
                            destination: destParam,
                            date: dateParam,
                        }}
                    />
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                {/* Results summary header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                    <div>
                        <div className="text-xs uppercase font-bold tracking-widest text-orange-600">
                            Intermediate-Stop Search Result
                        </div>
                        <h2 className="text-2xl font-black text-stone-900 mt-1">
                            {originParam} <span className="text-amber-500">→</span> {destParam}
                        </h2>
                        <p className="text-sm text-stone-500 mt-0.5">
                            Travel Date: <span className="font-semibold text-stone-700">{dateParam}</span> • {filteredResults.length} services ({activeCount} bookable, {departedCount} in transit)
                        </p>
                    </div>

                    {/* Sort selector */}
                    <div className="flex items-center gap-2">
                        <ArrowUpDown size={16} className="text-stone-500" />
                        <span className="text-sm text-stone-600 font-medium">Sort by:</span>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="px-3 py-1.5 rounded-xl border border-stone-300 bg-white text-sm font-medium text-stone-700 focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
                        >
                            <option value="time-asc">Departure Time (Earliest First)</option>
                            <option value="fare-asc">Price: Low to High</option>
                            <option value="fare-desc">Price: High to Low</option>
                        </select>
                    </div>
                </div>

                {/* ── Main Layout: Filters + Results ── */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Left Column: Filters */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white p-5 rounded-2xl border border-amber-200/70 shadow-sm space-y-6">
                            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                                <span className="font-bold text-stone-900 flex items-center gap-2">
                                    <Filter size={18} className="text-orange-600" />
                                    Filter Buses
                                </span>
                                {(selectedBusTypes.length > 0 || maxPrice < 1500 || !showDeparted) && (
                                    <button
                                        onClick={() => {
                                            setSelectedBusTypes([]);
                                            setMaxPrice(1500);
                                            setShowDeparted(true);
                                        }}
                                        className="text-xs text-orange-600 hover:text-orange-700 font-semibold cursor-pointer"
                                    >
                                        Reset
                                    </button>
                                )}
                            </div>

                            {/* Departed Buses Toggle (BlaBlaCar App Style) */}
                            <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                                <label className="flex items-center gap-2.5 text-xs font-bold text-stone-800 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={showDeparted}
                                        onChange={(e) => setShowDeparted(e.target.checked)}
                                        className="rounded text-orange-600 focus:ring-orange-500 accent-orange-600 w-4 h-4 cursor-pointer"
                                    />
                                    <span>Show Departed Buses ({departedCount})</span>
                                </label>
                                <p className="text-[11px] text-stone-500 mt-1 pl-6.5 leading-relaxed">
                                    Faded cards for buses en route. Live tracking available; booking closed.
                                </p>
                            </div>

                            {/* State Bus vs Volvo Pricing Breakdown */}
                            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs text-stone-800 space-y-2">
                                <div className="font-bold text-stone-900 flex items-center justify-between">
                                    <span>Bus Category Pricing</span>
                                    <span className="text-[10px] text-orange-600 font-black uppercase tracking-wider">Segment Fares</span>
                                </div>
                                <div className="space-y-1.5 text-[11px]">
                                    <div className="flex justify-between items-center text-amber-950">
                                        <span>• Govt Ordinary / Superfast:</span>
                                        <span className="font-extrabold text-amber-800">₹100 - ₹450</span>
                                    </div>
                                    <div className="flex justify-between items-center text-indigo-950">
                                        <span>• Semi-Sleeper:</span>
                                        <span className="font-extrabold text-indigo-800">₹130 - ₹620</span>
                                    </div>
                                    <div className="flex justify-between items-center text-cyan-950">
                                        <span>• HVAC Deluxe AC:</span>
                                        <span className="font-extrabold text-cyan-800">₹150 - ₹750</span>
                                    </div>
                                    <div className="flex justify-between items-center text-purple-950">
                                        <span>• Saarthi Volvo Luxury:</span>
                                        <span className="font-extrabold text-purple-800">₹200 - ₹1000</span>
                                    </div>
                                </div>
                            </div>

                            {/* Price Filter */}
                            <div>
                                <label className="text-sm font-semibold text-stone-800 block mb-2">
                                    Max Fare: <span className="text-orange-600 font-bold">₹{maxPrice}</span>
                                </label>
                                <input
                                    type="range"
                                    min="100"
                                    max="1500"
                                    step="50"
                                    value={maxPrice}
                                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                                    className="w-full accent-orange-600 cursor-pointer"
                                />
                                <div className="flex justify-between text-xs text-stone-400 mt-1">
                                    <span>₹100</span>
                                    <span>₹1500</span>
                                </div>
                            </div>

                            {/* Bus Type Filter */}
                            <div>
                                <label className="text-sm font-semibold text-stone-800 block mb-2">
                                    Bus Category
                                </label>
                                <div className="space-y-2">
                                    {['standard 2x2', 'superfast', 'volvo', 'ac', 'semi-sleeper'].map((type) => (
                                        <label key={type} className="flex items-center gap-2 text-sm text-stone-700 cursor-pointer capitalize">
                                            <input
                                                type="checkbox"
                                                checked={selectedBusTypes.includes(type)}
                                                onChange={() => toggleBusType(type)}
                                                className="rounded text-orange-600 focus:ring-orange-500 accent-orange-600 w-4 h-4 cursor-pointer"
                                            />
                                            <span>{type.replace('-', ' ')}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* AI Crowd Filter */}
                            <div>
                                <label className="text-sm font-semibold text-stone-800 block mb-2">
                                    AI Crowd Level
                                </label>
                                <div className="space-y-2">
                                    {[
                                        { id: 'low', label: '🟢 Low Crowd (<45%)' },
                                        { id: 'medium', label: '🟡 Medium (45-75%)' },
                                        { id: 'high', label: '🔴 High Crowd (>75%)' },
                                    ].map((c) => (
                                        <label key={c.id} className="flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={selectedCrowdLevels.includes(c.id)}
                                                onChange={() => {
                                                    setSelectedCrowdLevels((prev) =>
                                                        prev.includes(c.id) ? prev.filter((x) => x !== c.id) : [...prev, c.id]
                                                    );
                                                }}
                                                className="rounded text-orange-600 focus:ring-orange-500 accent-orange-600 w-4 h-4 cursor-pointer"
                                            />
                                            <span>{c.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* ♿ Accessibility-Aware Journey Planner Filter */}
                            <div className="pt-2 border-t border-stone-200 space-y-2">
                                <label className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                                    <Accessibility size={16} className="text-blue-600" />
                                    <span>Accessibility Planner</span>
                                </label>
                                <div className="space-y-2 text-xs text-stone-700">
                                    <label className="flex items-center gap-2 cursor-pointer font-medium">
                                        <input
                                            type="checkbox"
                                            checked={filterWheelchair}
                                            onChange={(e) => setFilterWheelchair(e.target.checked)}
                                            className="rounded text-blue-600 focus:ring-blue-500 accent-blue-600 w-4 h-4 cursor-pointer"
                                        />
                                        <span>♿ Wheelchair Ramp (Low-Floor)</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer font-medium">
                                        <input
                                            type="checkbox"
                                            checked={filterStepFree}
                                            onChange={(e) => setFilterStepFree(e.target.checked)}
                                            className="rounded text-blue-600 focus:ring-blue-500 accent-blue-600 w-4 h-4 cursor-pointer"
                                        />
                                        <span>🛗 Step-Free Stations Only</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer font-medium">
                                        <input
                                            type="checkbox"
                                            checked={filterShortWalk}
                                            onChange={(e) => setFilterShortWalk(e.target.checked)}
                                            className="rounded text-blue-600 focus:ring-blue-500 accent-blue-600 w-4 h-4 cursor-pointer"
                                        />
                                        <span>🚶 Short Walking Dist (&lt;180m)</span>
                                    </label>
                                </div>
                            </div>

                            {/* Intermediate Stop Guarantee Info */}
                            <div className="p-3.5 rounded-xl bg-orange-50/70 border border-orange-200/60 text-xs text-orange-950 space-y-1">
                                <div className="font-bold flex items-center gap-1.5 text-orange-700">
                                    <Sparkles size={14} />
                                    <span>Forward Corridor Guarantee</span>
                                </div>
                                <p className="text-stone-600 leading-relaxed">
                                    Every listed Haryana Roadways service passes through your boarding stop before your destination with accurate segment-wise pricing.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Search Results */}
                    <div className="lg:col-span-3 space-y-4">
                        {loading ? (
                            <div className="bg-white rounded-2xl p-12 text-center border border-amber-200/70">
                                <LoadingSpinner size="lg" message="Scanning Haryana Roadways & express services..." />
                            </div>
                        ) : error ? (
                            <div className="bg-white rounded-2xl p-8 border border-red-200 text-center space-y-3">
                                <AlertCircle size={36} className="mx-auto text-red-500" />
                                <h3 className="text-lg font-bold text-stone-900">{error}</h3>
                                <button
                                    onClick={fetchTrips}
                                    className="px-4 py-2 bg-orange-600 text-white rounded-xl text-sm font-bold cursor-pointer"
                                >
                                    Retry Search
                                </button>
                            </div>
                        ) : filteredResults.length === 0 ? (
                            <div className="bg-white rounded-2xl p-10 border border-amber-200/70 text-center space-y-4">
                                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto text-amber-700">
                                    <Bus size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-stone-900">
                                    No Direct Bus Found for this Specific Segment & Date
                                </h3>
                                <p className="text-stone-500 text-sm max-w-md mx-auto">
                                    Try searching for high-frequency GT Road services like <strong>Delhi to Chandigarh</strong> (₹1000) or <strong>Karnal to Ambala</strong> (₹200).
                                </p>
                                <div className="pt-2 flex flex-wrap justify-center gap-3">
                                    <button
                                        onClick={() => {
                                            const today = getLocalDateString();
                                            navigate(`/search?origin=Delhi&destination=Chandigarh&date=${today}`);
                                        }}
                                        className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold rounded-xl text-sm shadow-warm cursor-pointer"
                                    >
                                        Search Delhi → Chandigarh (₹1000)
                                    </button>
                                    <button
                                        onClick={() => {
                                            const today = getLocalDateString();
                                            navigate(`/search?origin=Karnal&destination=Ambala&date=${today}`);
                                        }}
                                        className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-xl text-sm cursor-pointer"
                                    >
                                        Search Karnal → Ambala (₹200)
                                    </button>
                                </div>
                            </div>
                        ) : (
                            /* Trip Result Cards */
                            filteredResults.map((trip) => {
                                const isDep = isDepartedTrip(trip);
                                return (
                                    <div
                                        key={trip.tripId}
                                        className={`rounded-2xl p-6 border transition-all duration-300 ${
                                            isDep
                                                ? 'bg-stone-100/90 border-stone-300 opacity-65 hover:opacity-85 shadow-none'
                                                : 'bg-white border-amber-200/80 shadow-sm hover:shadow-warm'
                                        }`}
                                    >
                                        {/* ── Status Banner (BlaBlaCar Style for Departed) ── */}
                                        {isDep ? (
                                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-stone-200 text-xs">
                                                <div className="flex items-center gap-2">
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold bg-stone-200 text-stone-700">
                                                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                                        Departed at {trip.origin.departure} • En Route
                                                    </span>
                                                    <span className="text-stone-500 font-medium hidden sm:inline">
                                                        Booking closed • Live tracking active
                                                    </span>
                                                </div>
                                                <span className="text-[11px] font-bold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-md">
                                                    GPS Signal Emitting
                                                </span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 mb-3 pb-2.5 border-b border-stone-100 text-xs">
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                                    Booking Open • Confirmed Seats Available
                                                </span>
                                            </div>
                                        )}

                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                            {/* Bus & Route info */}
                                            <div className="space-y-2 flex-1">
                                                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                                    <span className={`font-extrabold text-lg ${isDep ? 'text-stone-700' : 'text-stone-900'}`}>
                                                        {trip.busName}
                                                    </span>
                                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                                                        isDep ? 'bg-stone-200 text-stone-600' : 'bg-amber-100 text-amber-800'
                                                    }`}>
                                                        {trip.busType}
                                                    </span>
                                                    {trip.busType.toLowerCase().includes('volvo') ? (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
                                                            ★ Volvo Luxury
                                                        </span>
                                                    ) : trip.busType.toLowerCase().includes('ac') || trip.busType.toLowerCase().includes('hvac') || trip.busType.toLowerCase().includes('deluxe') ? (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-100 text-cyan-800 border border-cyan-200">
                                                            ❄ HVAC Deluxe AC
                                                        </span>
                                                    ) : trip.busType.toLowerCase().includes('semi-sleeper') ? (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                                                            💺 Semi-Sleeper
                                                        </span>
                                                    ) : (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                                                            🚌 Govt Ordinary / Superfast
                                                        </span>
                                                    )}
                                                    {trip.busName.includes('Haryana Roadways') && (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-100 text-blue-800 border border-blue-200">
                                                            State Transport
                                                        </span>
                                                    )}
                                                    {trip.crowd && (
                                                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${trip.crowd.crowdBadgeClass}`}>
                                                            <Users size={10} />
                                                            <span>{trip.crowd.crowdLabel} ({trip.crowd.occupancyPercent}% full)</span>
                                                        </span>
                                                    )}
                                                    {trip.crowd?.peakHourAnalysis?.isPeakHour && (
                                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-orange-100 text-orange-950 border border-orange-300 inline-flex items-center gap-1 shadow-2xs">
                                                            <Flame size={11} className="text-orange-600 animate-pulse" />
                                                            <span>{trip.crowd.peakHourAnalysis.rushPeriodName}</span>
                                                        </span>
                                                    )}
                                                    {trip.accessibility && (
                                                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border inline-flex items-center gap-1 shadow-2xs ${trip.accessibility.badgeClass}`}>
                                                            <Accessibility size={11} />
                                                            <span>{trip.accessibility.score}% Accessible • {trip.accessibility.wheelchairAccessible ? 'Wheelchair Ramp' : 'Priority Seating'}</span>
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="text-xs text-stone-500 font-medium">
                                                    Full Route: <span className="text-stone-700">{trip.routeName}</span>
                                                </div>

                                                {/* Stop Timeline */}
                                                <div className="flex items-center gap-4 pt-2">
                                                    <div>
                                                        <div className={`text-lg font-black ${isDep ? 'text-stone-600' : 'text-stone-900'}`}>
                                                            {trip.origin.departure}
                                                        </div>
                                                        <div className="text-xs font-semibold text-stone-600">
                                                            {trip.origin.stop.city} (Stop #{trip.origin.order})
                                                        </div>
                                                    </div>

                                                    <div className="flex-1 flex flex-col items-center px-2">
                                                        <span className="text-[10px] uppercase font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full mb-1">
                                                            Intermediate Segment
                                                        </span>
                                                        <div className="w-full flex items-center">
                                                            <div className={`w-2 h-2 rounded-full ${isDep ? 'bg-stone-400' : 'bg-orange-500'}`} />
                                                            <div className="flex-1 border-t-2 border-dashed border-stone-300 mx-1" />
                                                            <div className={`w-2 h-2 rounded-full ${isDep ? 'bg-stone-400' : 'bg-amber-600'}`} />
                                                        </div>
                                                    </div>

                                                    <div>
                                                        <div className={`text-lg font-black ${isDep ? 'text-stone-600' : 'text-stone-900'}`}>
                                                            {trip.destination.arrival}
                                                        </div>
                                                        <div className="text-xs font-semibold text-stone-600">
                                                            {trip.destination.stop.city} (Stop #{trip.destination.order})
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Amenities & Feature Interactive Toggles */}
                                                <div className="flex items-center gap-2 pt-1 text-xs text-stone-500 flex-wrap">
                                                    {trip.amenities.map((amenity, idx) => (
                                                        <span key={idx} className="flex items-center gap-1 bg-stone-50/80 px-2 py-0.5 rounded-md border border-stone-200 capitalize text-[11px]">
                                                            <Plug size={11} className="text-amber-600" />
                                                            <span>{amenity}</span>
                                                        </span>
                                                    ))}

                                                    {/* Stop Crowd Forecast Toggle */}
                                                    {trip.crowd?.stopPredictions?.length > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setExpandedCrowdTripId(expandedCrowdTripId === trip.tripId ? null : trip.tripId)}
                                                            className="flex items-center gap-1 text-[11px] font-bold text-orange-700 bg-orange-50 hover:bg-orange-100 px-2.5 py-0.5 rounded-md border border-orange-200 transition-colors cursor-pointer"
                                                        >
                                                            <Users size={11} />
                                                            <span>Stop-by-Stop Crowd Forecast</span>
                                                            {expandedCrowdTripId === trip.tripId ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                                                        </button>
                                                    )}

                                                    {/* Accessibility Details Toggle */}
                                                    {trip.accessibility && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setExpandedAccessTripId(expandedAccessTripId === trip.tripId ? null : trip.tripId)}
                                                            className="flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-0.5 rounded-md border border-blue-200 transition-colors cursor-pointer"
                                                        >
                                                            <Accessibility size={11} />
                                                            <span>Accessibility & Boarding Guide</span>
                                                            {expandedAccessTripId === trip.tripId ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                                                        </button>
                                                    )}
                                                </div>

                                                {/* ── Expandable Drawer: Stop-by-Stop Crowd Forecast ── */}
                                                {expandedCrowdTripId === trip.tripId && trip.crowd?.stopPredictions && (
                                                    <div className="mt-3 p-3.5 rounded-2xl bg-stone-900 text-white space-y-3 shadow-warm-lg animate-in fade-in">
                                                        <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                                                            <span className="text-xs font-black flex items-center gap-1.5 text-amber-400">
                                                                <Users size={14} />
                                                                <span>AI Stop-by-Stop Crowd Occupancy Prediction</span>
                                                            </span>
                                                            <span className="text-[10px] text-stone-400">
                                                                {trip.crowd.peakHourAnalysis?.historicalContext}
                                                            </span>
                                                        </div>

                                                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-1 text-center">
                                                            {trip.crowd.stopPredictions.map((sp, idx) => (
                                                                <div key={idx} className="p-2 rounded-xl bg-stone-800/90 border border-stone-700/80">
                                                                    <div className="text-[10px] text-stone-400 font-bold uppercase truncate">{sp.stopCity}</div>
                                                                    <div className="text-base font-black my-0.5" style={{ color: sp.stopColor }}>
                                                                        {sp.predictedOccupancyPct}%
                                                                    </div>
                                                                    <div className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full inline-block" style={{ backgroundColor: `${sp.stopColor}25`, color: sp.stopColor }}>
                                                                        {sp.crowdCategory}
                                                                    </div>
                                                                    <div className="text-[9px] text-stone-400 mt-1">
                                                                        +{sp.boardingsExpected} / -{sp.alightingsExpected}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* ── Expandable Drawer: Accessibility Journey Planner Details ── */}
                                                {expandedAccessTripId === trip.tripId && trip.accessibility && (
                                                    <div className="mt-3 p-3.5 rounded-2xl bg-blue-50 border-2 border-blue-200 text-stone-900 space-y-2.5 animate-in fade-in">
                                                        <div className="flex items-center justify-between border-b border-blue-200 pb-2">
                                                            <span className="text-xs font-black flex items-center gap-1.5 text-blue-900">
                                                                <Accessibility size={15} className="text-blue-600" />
                                                                <span>Accessibility Assessment: {trip.accessibility.tier}</span>
                                                            </span>
                                                            <span className="text-xs font-black text-blue-800 bg-blue-200/80 px-2.5 py-0.5 rounded-full">
                                                                Score: {trip.accessibility.score} / 100
                                                            </span>
                                                        </div>

                                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                                                            <div className="p-2.5 bg-white rounded-xl border border-blue-100">
                                                                <span className="font-bold text-stone-500 text-[10px] block uppercase">Boarding Mechanism</span>
                                                                <span className="font-extrabold text-stone-900 text-xs">
                                                                    {trip.accessibility.busAccess?.boardingType}
                                                                </span>
                                                                <div className="text-[10px] text-emerald-700 font-bold mt-1">
                                                                    {trip.accessibility.wheelchairAccessible ? '✓ 2 Secured Wheelchair Spaces' : '• Priority Row 1-4 Reserved'}
                                                                </div>
                                                            </div>

                                                            <div className="p-2.5 bg-white rounded-xl border border-blue-100">
                                                                <span className="font-bold text-stone-500 text-[10px] block uppercase">Terminal Walking Distance</span>
                                                                <span className="font-extrabold text-stone-900 text-xs">
                                                                    ~{trip.accessibility.walkingDistanceMeters}m Total Walking Distance
                                                                </span>
                                                                <div className="text-[10px] text-stone-600 mt-1">
                                                                    {trip.origin.stop.city} ({trip.accessibility.originWalkingDistance}m) → {trip.destination.stop.city} ({trip.accessibility.destWalkingDistance}m)
                                                                </div>
                                                            </div>

                                                            <div className="p-2.5 bg-white rounded-xl border border-blue-100">
                                                                <span className="font-bold text-stone-500 text-[10px] block uppercase">Station Ramp & Elevators</span>
                                                                <span className="font-extrabold text-stone-900 text-xs">
                                                                    {trip.accessibility.stepFree ? '✓ 100% Step-Free Concourse' : 'Curbside Ramp Access'}
                                                                </span>
                                                                <div className="text-[10px] text-stone-600 mt-1">
                                                                    Direct Intercity Corridor (0 Transfers Required)
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="space-y-1 pt-1">
                                                            {trip.accessibility.highlights.map((h, i) => (
                                                                <div key={i} className="text-[11px] text-blue-950 font-medium flex items-center gap-1.5">
                                                                    <Check size={12} className="text-blue-600 shrink-0" />
                                                                    <span>{h}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* AI Crowd Recommendation if high occupancy */}
                                                {(trip.crowd?.recommendedAlternativeBus || trip.crowd?.alternative) && !isDep && (
                                                    <div className="mt-2.5 p-3 rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 text-xs text-blue-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                                                        <div className="flex items-start sm:items-center gap-2">
                                                            <Sparkles size={16} className="text-blue-600 shrink-0 mt-0.5 sm:mt-0" />
                                                            <div>
                                                                <span className="font-extrabold text-blue-950 block">
                                                                    AI Smart Recommendation: Less Crowded Departure Available
                                                                </span>
                                                                <p className="text-stone-600 text-[11px] mt-0.5">
                                                                    Consider <strong>{(trip.crowd.recommendedAlternativeBus || trip.crowd.alternative).busName}</strong> departing at <strong>{(trip.crowd.recommendedAlternativeBus || trip.crowd.alternative).departureTime}</strong> • {(trip.crowd.recommendedAlternativeBus || trip.crowd.alternative).reason}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const alt = trip.crowd.recommendedAlternativeBus || trip.crowd.alternative;
                                                                const params = new URLSearchParams({
                                                                    tripId: alt.tripId,
                                                                    originOrder: trip.origin.order.toString(),
                                                                    destOrder: trip.destination.order.toString(),
                                                                    originStopId: trip.origin.stop.id,
                                                                    destStopId: trip.destination.stop.id,
                                                                    originName: trip.origin.stop.name,
                                                                    destName: trip.destination.stop.name,
                                                                    fare: trip.fare.toString(),
                                                                    date: trip.date,
                                                                });
                                                                navigate(`/trip/${alt.tripId}/seats?${params.toString()}`);
                                                            }}
                                                            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shrink-0 cursor-pointer self-start sm:self-auto shadow-sm"
                                                        >
                                                            Book Less Crowded Bus →
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Fare & CTA Actions */}
                                            <div className="md:border-l md:border-stone-200 md:pl-6 flex md:flex-col items-center justify-between md:items-end gap-3 shrink-0">
                                                <div className="text-left md:text-right">
                                                    <div className="text-xs text-stone-400 font-medium">Segment Fare ({trip.busType})</div>
                                                    <div className={`text-3xl font-black ${isDep ? 'text-stone-500 line-through' : 'text-orange-600'}`}>
                                                        ₹{trip.fare}
                                                    </div>
                                                    <div className={`text-[11px] font-semibold mt-0.5 ${isDep ? 'text-stone-400' : 'text-emerald-600'}`}>
                                                        {isDep ? `Departed ${trip.origin.stop.city}` : '✓ Guaranteed segment capacity'}
                                                    </div>
                                                </div>

                                                {/* Action Buttons */}
                                                {isDep ? (
                                                    <div className="flex flex-col sm:flex-row items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => navigate(`/track/${trip.tripId}`)}
                                                            className="px-5 py-2.5 bg-gradient-to-r from-stone-900 to-stone-800 hover:from-black hover:to-stone-900 text-white font-extrabold rounded-xl text-xs shadow-md transition-all flex items-center gap-2 group cursor-pointer"
                                                        >
                                                            <Radio size={14} className="text-emerald-400 animate-pulse" />
                                                            <span>Track Live Bus</span>
                                                            <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform text-stone-400" />
                                                        </button>
                                                        <button
                                                            disabled
                                                            className="px-3 py-2 bg-stone-200/90 text-stone-400 font-bold rounded-xl text-xs cursor-not-allowed border border-stone-300"
                                                            title="Booking is closed because this bus has already departed."
                                                        >
                                                            Booking Closed
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => handleViewSeats(trip)}
                                                        className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-xl text-sm shadow-warm transition-all flex items-center gap-2 group cursor-pointer"
                                                    >
                                                        <span>Select Seat</span>
                                                        <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SearchResultsPage;
