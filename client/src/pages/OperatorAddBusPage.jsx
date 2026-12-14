import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
    Bus, 
    Calendar, 
    Clock, 
    User, 
    ShieldCheck, 
    Plus, 
    Trash2, 
    ArrowLeft, 
    Sparkles, 
    CheckCircle2, 
    AlertCircle, 
    MapPin, 
    Check, 
    Accessibility, 
    HelpCircle, 
    Navigation,
    Phone
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const OperatorAddBusPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [loadingMeta, setLoadingMeta] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [metadata, setMetadata] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);
    const [successData, setSuccessData] = useState(null);

    // Form state
    const [stateCorporation, setStateCorporation] = useState('Haryana Roadways');
    const [busType, setBusType] = useState('Standard 2x2');
    const [busNumber, setBusNumber] = useState('');
    const [busName, setBusName] = useState('');
    const [totalSeats, setTotalSeats] = useState(40);
    const [selectedAmenities, setSelectedAmenities] = useState([
        'Charging Ports',
        'Luggage Rack',
        'Emergency Alarm / Panic Button',
    ]);

    // Crew Details
    const [driverName, setDriverName] = useState('');
    const [driverPhone, setDriverPhone] = useState('');
    const [conductorName, setConductorName] = useState('');
    const [conductorPhone, setConductorPhone] = useState('');

    // Schedule & Route
    const [selectedRouteId, setSelectedRouteId] = useState('r9');
    const [newRouteName, setNewRouteName] = useState('');
    const [serviceDate, setServiceDate] = useState(() => {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    });
    const [departureTime, setDepartureTime] = useState('08:30');

    // Accessibility
    const [wheelchairAccessible, setWheelchairAccessible] = useState(false);
    const [lowFloorRamp, setLowFloorRamp] = useState(false);
    const [audioVisualDisplay, setAudioVisualDisplay] = useState(false);

    // Intermediate stops table
    const [stopsSchedule, setStopsSchedule] = useState([]);

    // Fetch initial metadata
    useEffect(() => {
        loadMetadata();
    }, []);

    const loadMetadata = async () => {
        try {
            const res = await api.get('/operator/metadata');
            if (res.data) {
                setMetadata(res.data);
                // Pre-populate stops from route r9 if available
                const r9 = res.data.routes?.find((r) => r.id === 'r9');
                if (r9) {
                    populateStopsFromRoute(r9, '08:30');
                }
            }
        } catch (err) {
            console.error('Failed to load operator metadata:', err);
            setErrorMsg('Unable to load route metadata. Please ensure backend is running.');
        } finally {
            setLoadingMeta(false);
        }
    };

    // Pre-populates stops from an existing route template
    const populateStopsFromRoute = (routeObj, startDepTime = '08:30') => {
        if (!routeObj || !routeObj.stops) return;
        const [h, m] = startDepTime.split(':').map(Number);
        const startMinutes = h * 60 + m;

        const addMinutes = (baseMins, offset) => {
            const total = (baseMins + offset) % 1440;
            const nh = Math.floor(total / 60);
            const nm = total % 60;
            return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
        };

        const defaultOffsets = [0, 45, 90, 135, 180, 225, 285];

        const generated = routeObj.stops.map((rs, idx) => {
            const offset = defaultOffsets[idx] || (idx * 45);
            const arr = idx === 0 ? addMinutes(startMinutes, -30) : addMinutes(startMinutes, offset);
            const dep = idx === routeObj.stops.length - 1 ? arr : addMinutes(startMinutes, offset + (idx === 0 ? 0 : 5));
            return {
                stopId: rs.stopId,
                stopName: rs.stop?.name || rs.stop?.city || `Stop #${idx + 1}`,
                city: rs.stop?.city || '',
                order: idx + 1,
                arrivalTime: arr,
                departureTime: dep,
            };
        });

        setStopsSchedule(generated);
    };

    // Handle corridor route selection
    const handleRouteChange = (rId) => {
        setSelectedRouteId(rId);
        if (rId === 'new_custom_route') {
            // Default 3 custom stops
            setStopsSchedule([
                { stopId: 's4', stopName: 'Delhi ISBT Kashmere Gate', city: 'Delhi', order: 1, arrivalTime: '08:00', departureTime: '08:30' },
                { stopId: 's21', stopName: 'Karnal Nirmal Kutiya', city: 'Karnal', order: 2, arrivalTime: '10:30', departureTime: '10:40' },
                { stopId: 's3', stopName: 'Chandigarh ISBT', city: 'Chandigarh', order: 3, arrivalTime: '12:45', departureTime: '12:45' },
            ]);
        } else {
            const r = metadata?.routes?.find((x) => x.id === rId);
            if (r) {
                populateStopsFromRoute(r, departureTime);
            }
        }
    };

    // Stop time updates
    const handleStopTimeChange = (index, field, value) => {
        setStopsSchedule((prev) => {
            const copy = [...prev];
            copy[index] = { ...copy[index], [field]: value };
            return copy;
        });
    };

    // Add intermediate stop
    const handleAddStop = () => {
        const availableStops = metadata?.stops || [];
        const nextOrder = stopsSchedule.length + 1;
        const defaultStop = availableStops.find(s => !stopsSchedule.some(st => st.stopId === s.id)) || availableStops[0];

        setStopsSchedule((prev) => [
            ...prev,
            {
                stopId: defaultStop?.id || 's20',
                stopName: defaultStop?.name || 'Intermediate Station',
                city: defaultStop?.city || '',
                order: nextOrder,
                arrivalTime: departureTime,
                departureTime: departureTime,
            },
        ]);
    };

    // Remove stop
    const handleRemoveStop = (index) => {
        if (stopsSchedule.length <= 2) {
            alert('A bus route must have at least an Origin and Destination terminal.');
            return;
        }
        setStopsSchedule((prev) => {
            const filtered = prev.filter((_, i) => i !== index);
            return filtered.map((s, i) => ({ ...s, order: i + 1 }));
        });
    };

    // Toggle amenity checkbox
    const toggleAmenity = (amenity) => {
        setSelectedAmenities((prev) =>
            prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
        );
    };

    // Auto update name suggestion when corporation or number changes
    const handleBusNumberChange = (num) => {
        const clean = num.toUpperCase();
        setBusNumber(clean);
        if (!busName || busName.includes('(')) {
            setBusName(`${stateCorporation} (${clean || 'Express'})`);
        }
    };

    // Auto update accessibility options if Volvo is selected
    const handleBusTypeChange = (type) => {
        setBusType(type);
        const isPremium = type.toLowerCase().includes('volvo') || type.toLowerCase().includes('ac');
        if (isPremium) {
            setWheelchairAccessible(true);
            setLowFloorRamp(true);
            setAudioVisualDisplay(true);
            setTotalSeats(34);
        } else {
            setWheelchairAccessible(false);
            setLowFloorRamp(false);
            setAudioVisualDisplay(false);
            setTotalSeats(40);
        }
    };

    // Form Submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg(null);

        if (!busNumber.trim()) {
            setErrorMsg('Please enter a valid Bus Registration Number (e.g. HR-05-AX-4821).');
            return;
        }

        if (!driverName.trim()) {
            setErrorMsg('Please enter the assigned Driver name.');
            return;
        }

        if (!conductorName.trim()) {
            setErrorMsg('Please enter the assigned Conductor name.');
            return;
        }

        if (stopsSchedule.length < 2) {
            setErrorMsg('Please configure at least 2 stops for this route.');
            return;
        }

        setSubmitting(true);

        const payload = {
            stateCorporation,
            busType,
            busNumber: busNumber.trim(),
            busName: busName.trim() || `${stateCorporation} (${busNumber.trim()})`,
            totalSeats: Number(totalSeats) || 40,
            amenities: selectedAmenities,
            driverName: driverName.trim(),
            driverPhone: driverPhone.trim(),
            conductorName: conductorName.trim(),
            conductorPhone: conductorPhone.trim(),
            routeId: selectedRouteId,
            newRouteName: newRouteName.trim(),
            date: serviceDate,
            departureTime,
            stopsSchedule,
            accessibility: {
                wheelchairAccessible,
                lowFloorRamp,
                prioritySeats: 4,
                audioVisualDisplay,
            },
        };

        try {
            const res = await api.post('/operator/bus-service', payload);
            if (res.data?.success) {
                setSuccessData(res.data);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        } catch (err) {
            console.error('Submission error:', err);
            setErrorMsg(err.response?.data?.error || err.message || 'Failed to register bus service.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loadingMeta) {
        return (
            <div className="min-h-screen bg-amber-50/40 flex items-center justify-center p-6">
                <LoadingSpinner size="lg" message="Loading Operator Transit Fleet Controller..." />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-amber-50/40 pb-20 antialiased">
            {/* Top Banner */}
            <div className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-600 py-8 text-white shadow-warm">
                <div className="max-w-6xl mx-auto px-4 sm:px-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-200">
                                <Link to="/operator" className="flex items-center gap-1 hover:underline text-white/90">
                                    <ArrowLeft size={13} />
                                    <span>Operator Dashboard</span>
                                </Link>
                                <span>•</span>
                                <span>Fleet Registry</span>
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2.5">
                                <Bus size={28} />
                                <span>Register & Schedule Bus Service</span>
                            </h1>
                            <p className="text-xs text-amber-100 max-w-2xl leading-relaxed">
                                Authorize new public transport and express departures across state undertakings (Haryana Roadways, PRTC, HRTC). Configure intermediate station timetables, crew assignments, and segment capacity.
                            </p>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                            <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-extrabold backdrop-blur-md inline-flex items-center gap-1.5 border border-white/20">
                                <ShieldCheck size={14} className="text-amber-300" />
                                <span>Role: {user?.role === 'admin' ? 'Master Admin' : 'Bus Operator'}</span>
                            </span>
                            <span className="text-[11px] text-amber-100">
                                Operator: <strong>{user?.name || 'HRTC / Haryana Depot'}</strong>
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
                {/* ── Success Banner ── */}
                {successData && (
                    <div className="mb-8 p-6 sm:p-8 bg-emerald-50 border-2 border-emerald-300 rounded-3xl shadow-warm animate-in fade-in space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                                <CheckCircle2 size={28} />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-black text-emerald-950">
                                    Bus Service Successfully Scheduled & Published!
                                </h3>
                                <p className="text-sm text-emerald-800 mt-0.5">
                                    {successData.message}
                                </p>
                            </div>
                        </div>

                        <div className="bg-white p-4 rounded-2xl border border-emerald-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                            <div>
                                <span className="text-stone-400 block font-bold">Bus Service</span>
                                <span className="font-extrabold text-stone-900 text-sm">{successData.trip?.bus?.name}</span>
                            </div>
                            <div>
                                <span className="text-stone-400 block font-bold">Registration Number</span>
                                <span className="font-mono font-extrabold text-stone-900 text-sm">{successData.trip?.bus?.busNumber}</span>
                            </div>
                            <div>
                                <span className="text-stone-400 block font-bold">Departure Date & Time</span>
                                <span className="font-bold text-orange-600 text-sm">{successData.trip?.date} at {successData.trip?.departureTime}</span>
                            </div>
                            <div>
                                <span className="text-stone-400 block font-bold">Driver / Conductor</span>
                                <span className="font-bold text-stone-800">{successData.trip?.driver?.name} / {successData.trip?.conductor?.name}</span>
                            </div>
                        </div>

                        <div className="pt-2 flex flex-wrap items-center gap-3">
                            <Link
                                to={`/track/${successData.tripId}`}
                                className="px-5 py-2.5 bg-stone-900 hover:bg-black text-white font-extrabold rounded-xl text-xs shadow-md transition-all flex items-center gap-1.5"
                            >
                                <Navigation size={14} className="text-emerald-400" />
                                <span>Track Live Telemetry</span>
                            </Link>
                            <Link
                                to={`/search?origin=${stopsSchedule[0]?.city || 'Delhi'}&destination=${stopsSchedule[stopsSchedule.length - 1]?.city || 'Chandigarh'}&date=${serviceDate}`}
                                className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-extrabold rounded-xl text-xs shadow-md transition-all flex items-center gap-1.5"
                            >
                                <Bus size={14} />
                                <span>View in Passenger Search</span>
                            </Link>
                            <button
                                type="button"
                                onClick={() => {
                                    setSuccessData(null);
                                    setBusNumber('');
                                }}
                                className="px-4 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                            >
                                ＋ Add Another Bus Service
                            </button>
                        </div>
                    </div>
                )}

                {/* ── Error Banner ── */}
                {errorMsg && (
                    <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 flex items-start gap-3 shadow-xs">
                        <AlertCircle size={20} className="text-red-600 shrink-0 mt-0.5" />
                        <div>
                            <span className="font-bold block text-sm">Please review the form:</span>
                            <span className="text-xs font-medium">{errorMsg}</span>
                        </div>
                    </div>
                )}

                {/* ── Form Container ── */}
                <form onSubmit={handleSubmit} className="space-y-8">
                    
                    {/* SECTION 1: Bus Identification & State Carrier */}
                    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-warm space-y-6">
                        <div className="flex items-center gap-3 pb-3 border-b border-stone-100">
                            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                                1
                            </div>
                            <div>
                                <h2 className="text-lg font-black text-stone-900">
                                    Bus Fleet & State Undertaking Details
                                </h2>
                                <p className="text-xs text-stone-500">
                                    Specify vehicle registration, operating transport department, and seat layout
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {/* State Corporation */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-stone-800 block">
                                    State / Transport Undertaking <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={stateCorporation}
                                    onChange={(e) => {
                                        setStateCorporation(e.target.value);
                                        if (!busName || busName.includes('(')) {
                                            setBusName(`${e.target.value} (${busNumber || 'Express'})`);
                                        }
                                    }}
                                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:border-orange-500 cursor-pointer"
                                    required
                                >
                                    {(metadata?.corporations || [
                                        { id: 'haryana_roadways', name: 'Haryana Roadways' },
                                        { id: 'prtc', name: 'PRTC (PEPSU / Punjab Roadways)' },
                                        { id: 'hrtc', name: 'HRTC (Himachal Road Transport)' },
                                        { id: 'ctu', name: 'CTU (Chandigarh Transport Undertaking)' },
                                        { id: 'utc', name: 'UTC (Uttarakhand Transport Corp)' },
                                        { id: 'rsrtc', name: 'RSRTC (Rajasthan State Roadways)' },
                                        { id: 'private_luxury', name: 'Private Intercity Volvo Express' },
                                    ]).map((c) => (
                                        <option key={c.id} value={c.name}>
                                            {c.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Bus Type */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-stone-800 block">
                                    Bus Service Category <span className="text-red-500">*</span>
                                </label>
                                <select
                                    value={busType}
                                    onChange={(e) => handleBusTypeChange(e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:border-orange-500 cursor-pointer"
                                    required
                                >
                                    {(metadata?.busTypes || [
                                        { id: 'Standard 2x2', name: 'Standard 2x2 Ordinary / Express' },
                                        { id: 'Superfast', name: 'Superfast Non-Stop / Fast Passenger' },
                                        { id: 'HVAC Deluxe AC', name: 'HVAC Deluxe Air-Conditioned (2x2)' },
                                        { id: 'Volvo', name: 'Saarthi Multi-Axle Volvo Luxury (2x2)' },
                                        { id: 'Semi-Sleeper', name: 'Semi-Sleeper Reclining Express' },
                                    ]).map((bt) => (
                                        <option key={bt.id} value={bt.id}>
                                            {bt.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Bus Registration Number */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-stone-800 block">
                                    Bus Registration Number <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. HR-05-AX-4821 or PB-11-AB-1234"
                                    value={busNumber}
                                    onChange={(e) => handleBusNumberChange(e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-orange-500"
                                    required
                                />
                            </div>

                            {/* Bus Display Name */}
                            <div className="space-y-1.5 sm:col-span-2">
                                <label className="text-xs font-bold text-stone-800 block">
                                    Public Service Name
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Haryana Roadways (Karnal Flyer) or PRTC Fastway Express"
                                    value={busName}
                                    onChange={(e) => setBusName(e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-orange-500"
                                />
                            </div>

                            {/* Total Seats */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-stone-800 block">
                                    Total Physical Passenger Capacity
                                </label>
                                <select
                                    value={totalSeats}
                                    onChange={(e) => setTotalSeats(Number(e.target.value))}
                                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:border-orange-500 cursor-pointer"
                                >
                                    <option value={32}>32 Seats (2x2 Luxury Volvo)</option>
                                    <option value={34}>34 Seats (Saarthi Multi-Axle)</option>
                                    <option value={36}>36 Seats (HVAC Deluxe / Semi-Sleeper)</option>
                                    <option value={40}>40 Seats (Standard State Ordinary)</option>
                                    <option value={45}>45 Seats (High Capacity)</option>
                                </select>
                            </div>
                        </div>

                        {/* Amenities checklist */}
                        <div className="space-y-2 pt-2 border-t border-stone-100">
                            <label className="text-xs font-bold text-stone-800 block">
                                Onboard Passenger Amenities:
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 text-xs">
                                {(metadata?.amenitiesList || [
                                    'Air Conditioning',
                                    'Charging Ports',
                                    'High-Speed WiFi',
                                    'CCTV Surveillance',
                                    'Emergency Alarm / Panic Button',
                                    'Hydraulic Low-Floor Wheelchair Ramp',
                                    'Luggage Rack',
                                    'Reading Lights',
                                    'Water Bottle & Blanket',
                                    'Fire Extinguisher & First-Aid Box',
                                ]).map((amenity) => {
                                    const checked = selectedAmenities.includes(amenity);
                                    return (
                                        <label
                                            key={amenity}
                                            className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-colors ${
                                                checked 
                                                    ? 'bg-orange-50 border-orange-300 text-orange-950 font-bold' 
                                                    : 'bg-stone-50/60 border-stone-200 text-stone-700 font-medium'
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={() => toggleAmenity(amenity)}
                                                className="rounded text-orange-600 focus:ring-orange-500 accent-orange-600 w-3.5 h-3.5"
                                            />
                                            <span className="text-[11px] truncate">{amenity}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* SECTION 2: Crew & Duty Staff */}
                    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-warm space-y-6">
                        <div className="flex items-center gap-3 pb-3 border-b border-stone-100">
                            <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                                2
                            </div>
                            <div>
                                <h2 className="text-lg font-black text-stone-900">
                                    Duty Crew Details (Driver & Conductor)
                                </h2>
                                <p className="text-xs text-stone-500">
                                    Recorded for safety compliance, live dispatch communication, and passenger assistance
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {/* Driver Card */}
                            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                                <div className="flex items-center gap-2 text-stone-900 font-extrabold text-sm pb-1 border-b border-stone-200">
                                    <User size={16} className="text-orange-600" />
                                    <span>Assigned Driver</span>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-bold text-stone-700 block">
                                        Driver Full Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Gurmeet Singh"
                                        value={driverName}
                                        onChange={(e) => setDriverName(e.target.value)}
                                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-semibold text-stone-900 focus:outline-none focus:border-orange-500"
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-bold text-stone-700 block">
                                        Driver Contact Number
                                    </label>
                                    <div className="relative">
                                        <Phone size={14} className="absolute left-3 top-2.5 text-stone-400" />
                                        <input
                                            type="tel"
                                            placeholder="98765-43210"
                                            value={driverPhone}
                                            onChange={(e) => setDriverPhone(e.target.value)}
                                            className="w-full pl-9 pr-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-mono font-medium text-stone-900 focus:outline-none focus:border-orange-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Conductor Card */}
                            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-3">
                                <div className="flex items-center gap-2 text-stone-900 font-extrabold text-sm pb-1 border-b border-stone-200">
                                    <User size={16} className="text-amber-600" />
                                    <span>Assigned Conductor / Inspector</span>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-bold text-stone-700 block">
                                        Conductor Full Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Ramesh Kumar Sharma"
                                        value={conductorName}
                                        onChange={(e) => setConductorName(e.target.value)}
                                        className="w-full px-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-semibold text-stone-900 focus:outline-none focus:border-orange-500"
                                        required
                                    />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-bold text-stone-700 block">
                                        Conductor Contact Number
                                    </label>
                                    <div className="relative">
                                        <Phone size={14} className="absolute left-3 top-2.5 text-stone-400" />
                                        <input
                                            type="tel"
                                            placeholder="98765-43211"
                                            value={conductorPhone}
                                            onChange={(e) => setConductorPhone(e.target.value)}
                                            className="w-full pl-9 pr-3 py-2 bg-white border border-stone-200 rounded-xl text-xs font-mono font-medium text-stone-900 focus:outline-none focus:border-orange-500"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 3: Route Corridor & Stop Timetable Builder */}
                    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-warm space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-stone-100">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                                    3
                                </div>
                                <div>
                                    <h2 className="text-lg font-black text-stone-900">
                                        Route Corridor & Stop-by-Stop Timetable
                                    </h2>
                                    <p className="text-xs text-stone-500">
                                        Define intermediate station arrival and departure times for accurate passenger segment bookings
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleAddStop}
                                className="px-3.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto"
                            >
                                <Plus size={14} />
                                <span>Add Intermediate Stop</span>
                            </button>
                        </div>

                        {/* Route Corridor & Date */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-stone-800 block">
                                    Transit Corridor Template
                                </label>
                                <select
                                    value={selectedRouteId}
                                    onChange={(e) => handleRouteChange(e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:border-orange-500 cursor-pointer"
                                >
                                    {(metadata?.routes || [
                                        { id: 'r9', name: 'Delhi ↔ Chandigarh GT Road (via Karnal, Ambala)' },
                                        { id: 'r1', name: 'Delhi ↔ Manali Scenic Highway (via Mandi, Kullu)' },
                                        { id: 'r2', name: 'Chandigarh ↔ Dharamshala (via Una, Kangra)' },
                                    ]).map((r) => (
                                        <option key={r.id} value={r.id}>
                                            {r.name}
                                        </option>
                                    ))}
                                    <option value="new_custom_route">＋ Custom Intermediate Route</option>
                                </select>
                            </div>

                            {/* Service Date */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-stone-800 block">
                                    Service Date <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={serviceDate}
                                    onChange={(e) => setServiceDate(e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:border-orange-500 cursor-pointer"
                                    required
                                />
                            </div>

                            {/* Origin Departure Time */}
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-stone-800 block">
                                    Origin Departure Time <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="time"
                                    value={departureTime}
                                    onChange={(e) => {
                                        setDepartureTime(e.target.value);
                                        const curR = metadata?.routes?.find((x) => x.id === selectedRouteId);
                                        if (curR) populateStopsFromRoute(curR, e.target.value);
                                    }}
                                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-bold text-stone-900 focus:outline-none focus:border-orange-500 cursor-pointer"
                                    required
                                />
                            </div>
                        </div>

                        {selectedRouteId === 'new_custom_route' && (
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-stone-800 block">
                                    Custom Route Name (e.g. Ambala ↔ Shimla Super Express)
                                </label>
                                <input
                                    type="text"
                                    placeholder="Enter corridor route title"
                                    value={newRouteName}
                                    onChange={(e) => setNewRouteName(e.target.value)}
                                    className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-900 focus:outline-none focus:border-orange-500"
                                />
                            </div>
                        )}

                        {/* Interactive Stop Timetable Grid */}
                        <div className="space-y-2">
                            <span className="text-xs font-bold text-stone-700 block">
                                Configured Station Timetable ({stopsSchedule.length} Stops):
                            </span>
                            <div className="overflow-x-auto rounded-2xl border border-stone-200">
                                <table className="w-full text-left text-xs">
                                    <thead>
                                        <tr className="bg-stone-100 text-stone-500 uppercase tracking-wider font-extrabold text-[10px]">
                                            <th className="py-2.5 px-3">Order</th>
                                            <th className="py-2.5 px-3">Station Name / City</th>
                                            <th className="py-2.5 px-3">Scheduled Arrival</th>
                                            <th className="py-2.5 px-3">Scheduled Departure</th>
                                            <th className="py-2.5 px-3">Stop Role</th>
                                            <th className="py-2.5 px-3 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stone-100 bg-white text-stone-800">
                                        {stopsSchedule.map((st, idx) => {
                                            const isOrigin = idx === 0;
                                            const isDest = idx === stopsSchedule.length - 1;
                                            return (
                                                <tr key={idx} className="hover:bg-amber-50/40 transition-colors">
                                                    <td className="py-3 px-3 font-bold text-stone-900">
                                                        #{st.order}
                                                    </td>
                                                    <td className="py-3 px-3 min-w-[200px]">
                                                        {selectedRouteId === 'new_custom_route' ? (
                                                            <select
                                                                value={st.stopId}
                                                                onChange={(e) => {
                                                                    const sel = metadata?.stops?.find((s) => s.id === e.target.value);
                                                                    handleStopTimeChange(idx, 'stopId', e.target.value);
                                                                    handleStopTimeChange(idx, 'stopName', sel?.name || '');
                                                                    handleStopTimeChange(idx, 'city', sel?.city || '');
                                                                }}
                                                                className="w-full px-2.5 py-1.5 bg-stone-50 border border-stone-200 rounded-lg text-xs font-bold text-stone-900"
                                                            >
                                                                {metadata?.stops?.map((s) => (
                                                                    <option key={s.id} value={s.id}>
                                                                        {s.name} ({s.city})
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        ) : (
                                                            <div>
                                                                <span className="font-extrabold text-stone-900 block">{st.stopName}</span>
                                                                <span className="text-[10px] text-stone-400">{st.city}</span>
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <input
                                                            type="time"
                                                            value={st.arrivalTime}
                                                            onChange={(e) => handleStopTimeChange(idx, 'arrivalTime', e.target.value)}
                                                            disabled={isOrigin}
                                                            className="px-2 py-1 bg-stone-50 border border-stone-200 rounded-lg text-xs font-mono font-bold text-stone-900 disabled:opacity-50"
                                                        />
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <input
                                                            type="time"
                                                            value={st.departureTime}
                                                            onChange={(e) => handleStopTimeChange(idx, 'departureTime', e.target.value)}
                                                            disabled={isDest}
                                                            className="px-2 py-1 bg-stone-50 border border-stone-200 rounded-lg text-xs font-mono font-bold text-stone-900 disabled:opacity-50"
                                                        />
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                                            isOrigin 
                                                                ? 'bg-emerald-100 text-emerald-800' 
                                                                : isDest 
                                                                ? 'bg-purple-100 text-purple-800' 
                                                                : 'bg-amber-100 text-amber-800'
                                                        }`}>
                                                            {isOrigin ? 'Origin Terminal' : isDest ? 'Final Terminal' : 'Intermediate'}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-3 text-right">
                                                        {!isOrigin && !isDest && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleRemoveStop(idx)}
                                                                className="p-1.5 text-stone-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                                                                title="Remove intermediate station"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* SECTION 4: Accessibility & Inclusion Options */}
                    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/80 shadow-warm space-y-4">
                        <div className="flex items-center gap-3 pb-3 border-b border-stone-100">
                            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                                4
                            </div>
                            <div>
                                <h2 className="text-lg font-black text-stone-900 flex items-center gap-2">
                                    <span>Accessibility & Passenger Mobility Standards</span>
                                    <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full uppercase">
                                        Transit Compliance
                                    </span>
                                </h2>
                                <p className="text-xs text-stone-500">
                                    Configures wheelchair accessibility compliance, boarding ramps, and audio-visual guidance
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                            <label className={`p-3.5 rounded-2xl border flex items-start gap-3 cursor-pointer transition-colors ${
                                wheelchairAccessible ? 'bg-blue-50/80 border-blue-300 text-blue-950' : 'bg-stone-50 border-stone-200 text-stone-700'
                            }`}>
                                <input
                                    type="checkbox"
                                    checked={wheelchairAccessible}
                                    onChange={(e) => setWheelchairAccessible(e.target.checked)}
                                    className="rounded text-blue-600 focus:ring-blue-500 accent-blue-600 w-4 h-4 mt-0.5"
                                />
                                <div>
                                    <span className="font-extrabold block">♿ Wheelchair Accessible</span>
                                    <span className="text-[11px] text-stone-500">Secured onboard wheelchair anchorage bays</span>
                                </div>
                            </label>

                            <label className={`p-3.5 rounded-2xl border flex items-start gap-3 cursor-pointer transition-colors ${
                                lowFloorRamp ? 'bg-blue-50/80 border-blue-300 text-blue-950' : 'bg-stone-50 border-stone-200 text-stone-700'
                            }`}>
                                <input
                                    type="checkbox"
                                    checked={lowFloorRamp}
                                    onChange={(e) => setLowFloorRamp(e.target.checked)}
                                    className="rounded text-blue-600 focus:ring-blue-500 accent-blue-600 w-4 h-4 mt-0.5"
                                />
                                <div>
                                    <span className="font-extrabold block">🛗 Hydraulic Low-Floor Ramp</span>
                                    <span className="text-[11px] text-stone-500">Step-free curbside and platform boarding</span>
                                </div>
                            </label>

                            <label className={`p-3.5 rounded-2xl border flex items-start gap-3 cursor-pointer transition-colors ${
                                audioVisualDisplay ? 'bg-blue-50/80 border-blue-300 text-blue-950' : 'bg-stone-50 border-stone-200 text-stone-700'
                            }`}>
                                <input
                                    type="checkbox"
                                    checked={audioVisualDisplay}
                                    onChange={(e) => setAudioVisualDisplay(e.target.checked)}
                                    className="rounded text-blue-600 focus:ring-blue-500 accent-blue-600 w-4 h-4 mt-0.5"
                                />
                                <div>
                                    <span className="font-extrabold block">🔊 Audio-Visual Displays</span>
                                    <span className="text-[11px] text-stone-500">Bilingual LED screens and audio stop announcements</span>
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* Form Action Controls */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                        <Link
                            to="/operator"
                            className="px-6 py-3 rounded-2xl bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold text-xs transition-colors cursor-pointer"
                        >
                            Cancel & Return to Dashboard
                        </Link>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-black rounded-2xl text-sm shadow-warm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                            {submitting ? (
                                <span>Publishing to Transit Roster...</span>
                            ) : (
                                <>
                                    <Sparkles size={16} />
                                    <span>Authorize & Publish Bus Service</span>
                                </>
                            )}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default OperatorAddBusPage;
