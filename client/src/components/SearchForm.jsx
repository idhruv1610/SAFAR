import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Users, Search, ArrowRightLeft, ChevronDown, Check } from 'lucide-react';
import { getLocalDateString } from '../utils/dateUtils';

const CITIES = [
    // Himachal Pradesh & Northern Hill Corridors
    'Chandigarh', 'Delhi', 'Shimla', 'Manali', 'Hamirpur', 'Una',
    'Dharamshala', 'Kullu', 'Mandi', 'Pathankot', 'Bilaspur',
    'Solan', 'Kangra', 'Palampur', 'Baijnath', 'Chamba', 'Dalhousie',
    'Nahan', 'Paonta Sahib', 'Baddi', 'Nalagarh',
    // Punjab & Haryana
    'Amritsar', 'Jalandhar', 'Ludhiana', 'Patiala', 'Ambala',
    'Panipat', 'Karnal', 'Kurukshetra', 'Sonipat', 'Gurgaon', 'Faridabad',
    // Uttarakhand & UP
    'Dehradun', 'Haridwar', 'Rishikesh', 'Roorkee', 'Nainital',
    'Noida', 'Ghaziabad', 'Agra', 'Mathura', 'Lucknow', 'Kanpur',
    // Rajasthan & Metros
    'Jaipur', 'Udaipur', 'Jodhpur', 'Ajmer',
    'Mumbai', 'Pune', 'Bangalore', 'Ahmedabad'
];

const POPULAR_HUBS = [
    'Chandigarh', 'Delhi', 'Shimla', 'Manali', 
    'Una', 'Hamirpur', 'Dharamshala', 'Amritsar', 'Dehradun', 'Jaipur'
];

const SearchForm = ({ variant = 'hero', initialValues }) => {
    const navigate = useNavigate();
    const [origin, setOrigin] = useState(initialValues?.origin || 'Delhi');
    const [destination, setDestination] = useState(initialValues?.destination || 'Chandigarh');
    const [date, setDate] = useState(initialValues?.date || getLocalDateString());
    const [passengers, setPassengers] = useState(initialValues?.passengers || 1);
    
    const [originOpen, setOriginOpen] = useState(false);
    const [destOpen, setDestOpen] = useState(false);
    const [originFilter, setOriginFilter] = useState('');
    const [destFilter, setDestFilter] = useState('');

    const originRef = useRef(null);
    const destRef = useRef(null);

    // Close dropdowns on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (originRef.current && !originRef.current.contains(e.target)) {
                setOriginOpen(false);
            }
            if (destRef.current && !destRef.current.contains(e.target)) {
                setDestOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const swap = () => {
        const temp = origin;
        setOrigin(destination);
        setDestination(temp);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (!origin || !destination || !date) return;
        const params = new URLSearchParams({
            origin,
            destination,
            date,
            passengers: passengers.toString(),
        });
        navigate(`/search?${params.toString()}`);
    };

    const filteredOrigins = CITIES.filter((c) =>
        c.toLowerCase().includes(originFilter.toLowerCase()) && c !== destination
    );
    const filteredDests = CITIES.filter((c) =>
        c.toLowerCase().includes(destFilter.toLowerCase()) && c !== origin
    );

    const isHero = variant === 'hero';

    return (
        <form onSubmit={handleSearch} className="w-full">
            <div className={`${
                isHero
                    ? 'bg-white/95 backdrop-blur-md rounded-3xl shadow-warm-xl p-6 md:p-8 border border-amber-100'
                    : 'bg-white rounded-2xl shadow-md p-4 border border-stone-200'
            }`}>
                <div className={`grid gap-4 ${
                    isHero
                        ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr,auto,1fr,1.1fr,1fr,auto]'
                        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr,auto,1fr,1.1fr,1fr,auto]'
                } items-end`}>
                    
                    {/* ── Origin Dropdown ── */}
                    <div className="relative" ref={originRef}>
                        <label className="label flex items-center justify-between text-xs font-bold text-stone-700 mb-1.5">
                            <span className="flex items-center gap-1.5">
                                <MapPin size={15} className="text-orange-500" />
                                From (Boarding Stop)
                            </span>
                            {origin && (
                                <span className="text-[10px] text-orange-600 font-semibold cursor-pointer" onClick={() => setOriginOpen(true)}>
                                    Change
                                </span>
                            )}
                        </label>
                        
                        <div 
                            onClick={() => { setOriginOpen(!originOpen); setDestOpen(false); }}
                            className="input-field cursor-pointer flex items-center justify-between bg-white border border-stone-300 hover:border-orange-400 rounded-xl px-3.5 py-2.5 transition-colors"
                        >
                            <span className={origin ? 'font-bold text-stone-900 text-sm' : 'text-stone-400 text-sm'}>
                                {origin || 'Select departure city'}
                            </span>
                            <ChevronDown size={16} className={`text-stone-400 transition-transform ${originOpen ? 'rotate-180 text-orange-500' : ''}`} />
                        </div>

                        {originOpen && (
                            <div className="absolute z-50 mt-1.5 w-full sm:w-80 bg-white rounded-2xl shadow-2xl border border-amber-200 p-3 max-h-80 overflow-y-auto left-0 animate-in fade-in slide-in-from-top-2 duration-150">
                                {/* Search input inside dropdown */}
                                <div className="sticky top-0 bg-white pb-2 mb-2 border-b border-stone-100 z-10">
                                    <input
                                        type="text"
                                        placeholder="Type city name..."
                                        value={originFilter}
                                        onChange={(e) => setOriginFilter(e.target.value)}
                                        autoFocus
                                        onClick={(e) => e.stopPropagation()}
                                        className="w-full px-3 py-2 text-xs rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-stone-900 font-medium"
                                    />
                                    {/* Popular Hub Chips */}
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                        <span className="text-[10px] font-bold text-stone-400 w-full">Quick Pick:</span>
                                        {POPULAR_HUBS.filter(h => h !== destination).slice(0, 6).map(city => (
                                            <button
                                                key={city}
                                                type="button"
                                                onClick={() => {
                                                    setOrigin(city);
                                                    setOriginFilter('');
                                                    setOriginOpen(false);
                                                }}
                                                className={`text-[11px] px-2 py-1 rounded-lg border font-semibold transition-all ${
                                                    origin === city
                                                        ? 'bg-orange-500 text-white border-orange-600'
                                                        : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-orange-100'
                                                }`}
                                            >
                                                {city}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="text-[10px] uppercase font-bold tracking-wider text-stone-400 px-2 py-1">
                                    All Destinations ({filteredOrigins.length})
                                </div>
                                
                                <div className="space-y-0.5">
                                    {filteredOrigins.map((city) => (
                                        <button
                                            key={city}
                                            type="button"
                                            onClick={() => {
                                                setOrigin(city);
                                                setOriginFilter('');
                                                setOriginOpen(false);
                                            }}
                                            className={`w-full text-left px-3 py-2 text-xs rounded-xl transition-colors flex items-center justify-between ${
                                                origin === city
                                                    ? 'bg-orange-50 text-orange-700 font-bold'
                                                    : 'hover:bg-stone-50 text-stone-700'
                                            }`}
                                        >
                                            <span>{city}</span>
                                            {origin === city && <Check size={14} className="text-orange-600" />}
                                        </button>
                                    ))}
                                    {filteredOrigins.length === 0 && (
                                        <p className="px-3 py-4 text-xs text-stone-400 text-center">No matching cities found</p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Swap Button ── */}
                    <div className="flex items-center justify-center pb-0.5">
                        <button
                            type="button"
                            onClick={swap}
                            title="Swap origin and destination"
                            className="p-2.5 rounded-2xl bg-orange-50 hover:bg-orange-100 text-orange-600 border border-orange-200 hover:scale-105 transition-all shadow-sm"
                        >
                            <ArrowRightLeft size={16} />
                        </button>
                    </div>

                    {/* ── Destination Dropdown ── */}
                    <div className="relative" ref={destRef}>
                        <label className="label flex items-center justify-between text-xs font-bold text-stone-700 mb-1.5">
                            <span className="flex items-center gap-1.5">
                                <MapPin size={15} className="text-orange-500" />
                                To (Dropping Stop)
                            </span>
                            {destination && (
                                <span className="text-[10px] text-orange-600 font-semibold cursor-pointer" onClick={() => setDestOpen(true)}>
                                    Change
                                </span>
                            )}
                        </label>

                        <div 
                            onClick={() => { setDestOpen(!destOpen); setOriginOpen(false); }}
                            className="input-field cursor-pointer flex items-center justify-between bg-white border border-stone-300 hover:border-orange-400 rounded-xl px-3.5 py-2.5 transition-colors"
                        >
                            <span className={destination ? 'font-bold text-stone-900 text-sm' : 'text-stone-400 text-sm'}>
                                {destination || 'Select arrival city'}
                            </span>
                            <ChevronDown size={16} className={`text-stone-400 transition-transform ${destOpen ? 'rotate-180 text-orange-500' : ''}`} />
                        </div>

                        {destOpen && (
                            <div className="absolute z-50 mt-1.5 w-full sm:w-80 bg-white rounded-2xl shadow-2xl border border-amber-200 p-3 max-h-80 overflow-y-auto left-0 animate-in fade-in slide-in-from-top-2 duration-150">
                                {/* Search input inside dropdown */}
                                <div className="sticky top-0 bg-white pb-2 mb-2 border-b border-stone-100 z-10">
                                    <input
                                        type="text"
                                        placeholder="Type city name..."
                                        value={destFilter}
                                        onChange={(e) => setDestFilter(e.target.value)}
                                        autoFocus
                                        onClick={(e) => e.stopPropagation()}
                                        className="w-full px-3 py-2 text-xs rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-stone-900 font-medium"
                                    />
                                    {/* Popular Hub Chips */}
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                        <span className="text-[10px] font-bold text-stone-400 w-full">Quick Pick:</span>
                                        {POPULAR_HUBS.filter(h => h !== origin).slice(0, 6).map(city => (
                                            <button
                                                key={city}
                                                type="button"
                                                onClick={() => {
                                                    setDestination(city);
                                                    setDestFilter('');
                                                    setDestOpen(false);
                                                }}
                                                className={`text-[11px] px-2 py-1 rounded-lg border font-semibold transition-all ${
                                                    destination === city
                                                        ? 'bg-orange-500 text-white border-orange-600'
                                                        : 'bg-amber-50 text-amber-900 border-amber-200 hover:bg-orange-100'
                                                }`}
                                            >
                                                {city}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="text-[10px] uppercase font-bold tracking-wider text-stone-400 px-2 py-1">
                                    All Destinations ({filteredDests.length})
                                </div>
                                
                                <div className="space-y-0.5">
                                    {filteredDests.map((city) => (
                                        <button
                                            key={city}
                                            type="button"
                                            onClick={() => {
                                                setDestination(city);
                                                setDestFilter('');
                                                setDestOpen(false);
                                            }}
                                            className={`w-full text-left px-3 py-2 text-xs rounded-xl transition-colors flex items-center justify-between ${
                                                destination === city
                                                    ? 'bg-orange-50 text-orange-700 font-bold'
                                                    : 'hover:bg-stone-50 text-stone-700'
                                            }`}
                                        >
                                            <span>{city}</span>
                                            {destination === city && <Check size={14} className="text-orange-600" />}
                                        </button>
                                    ))}
                                    {filteredDests.length === 0 && (
                                        <p className="px-3 py-4 text-xs text-stone-400 text-center">No matching cities found</p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Date Picker ── */}
                    <div>
                        <label className="label flex items-center gap-1.5 text-xs font-bold text-stone-700 mb-1.5">
                            <Calendar size={15} className="text-orange-500" />
                            Travel Date
                        </label>
                        <input
                            type="date"
                            value={date}
                            min={getLocalDateString()}
                            onChange={(e) => setDate(e.target.value)}
                            className="input-field w-full border border-stone-300 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        />
                    </div>

                    {/* ── Passengers ── */}
                    <div>
                        <label className="label flex items-center gap-1.5 text-xs font-bold text-stone-700 mb-1.5">
                            <Users size={15} className="text-orange-500" />
                            Passengers
                        </label>
                        <select
                            value={passengers}
                            onChange={(e) => setPassengers(Number(e.target.value))}
                            className="input-field w-full border border-stone-300 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        >
                            {[1, 2, 3, 4, 5, 6].map((n) => (
                                <option key={n} value={n}>
                                    {n} {n === 1 ? 'Passenger' : 'Passengers'}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* ── Search CTA ── */}
                    <div>
                        <button
                            type="submit"
                            className="w-full bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-extrabold px-6 py-2.5 rounded-xl shadow-warm flex items-center justify-center gap-2 transition-all hover:scale-[1.02] cursor-pointer text-sm"
                        >
                            <Search size={17} />
                            <span>{isHero ? 'Search Buses' : 'Search'}</span>
                        </button>
                    </div>

                </div>
            </div>
        </form>
    );
};

export default SearchForm;
