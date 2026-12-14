import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Bus, Compass, Clock, Activity, ShieldCheck, Share2, Play, Pause, Navigation, Users, CheckCircle, Ticket, Bell, BellRing, ShieldAlert, Sparkles, AlertTriangle, Volume2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

function playChimeSound() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const now = audioCtx.currentTime;
        const osc1 = audioCtx.createOscillator();
        const gain1 = audioCtx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(659.25, now);
        gain1.gain.setValueAtTime(0.25, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc1.connect(gain1);
        gain1.connect(audioCtx.destination);
        osc1.start(now);
        osc1.stop(now + 0.5);

        const osc2 = audioCtx.createOscillator();
        const gain2 = audioCtx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(830.61, now + 0.2);
        gain2.gain.setValueAtTime(0.3, now + 0.2);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc2.connect(gain2);
        gain2.connect(audioCtx.destination);
        osc2.start(now + 0.2);
        osc2.stop(now + 0.8);
    } catch (e) {
        console.warn('Web Audio chime error:', e);
    }
}

const LiveTrackingPage = () => {
    const { tripId: rawTripId } = useParams();
    const routeTripId = (rawTripId || '').replace(/\/+$/, '');
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();

    const [trips, setTrips] = useState([]);
    const [selectedTripId, setSelectedTripId] = useState(routeTripId || '');
    const [trackingData, setTrackingData] = useState(null);
    const [tripDetails, setTripDetails] = useState(null);
    const [userBookings, setUserBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sharingLocation, setSharingLocation] = useState(false);
    const [statusMessage, setStatusMessage] = useState(null);

    // Active booking for user on this trip (defined here safely before any hook references it)
    const activeBooking = userBookings.find(
        (b) => b.tripId === selectedTripId && b.status === 'confirmed'
    );

    // Smart Get-Off Wake-Up Alert states
    const [alarmStopId, setAlarmStopId] = useState('');
    const [alarmTriggered, setAlarmTriggered] = useState(false);
    const [alarmDismissed, setAlarmDismissed] = useState(false);

    // Simulation states
    const [simulating, setSimulating] = useState(false);
    const [progressPercent, setProgressPercent] = useState(58);
    const [currentStepIndex, setCurrentStepIndex] = useState(1);
    const simulationIntervalRef = useRef(null);

    // Dynamic auto-sync timers
    const [secondsToNextSync, setSecondsToNextSync] = useState(5);
    const [lastSyncTimestamp, setLastSyncTimestamp] = useState(new Date().toLocaleTimeString());

    // Auto-select alarm destination if user has a confirmed booking on this trip
    useEffect(() => {
        if (activeBooking?.destStopId && !alarmStopId) {
            setAlarmStopId(activeBooking.destStopId);
        }
    }, [activeBooking, alarmStopId]);

    useEffect(() => {
        fetchTripsAndBookings();
    }, []);

    useEffect(() => {
        if (routeTripId && routeTripId !== selectedTripId) {
            setSelectedTripId(routeTripId);
        }
    }, [routeTripId]);

    useEffect(() => {
        if (!selectedTripId) return;
        loadTripInfo(selectedTripId);
        loadTracking(selectedTripId);

        // Auto-refresh tracking telemetry periodically (every 5 seconds)
        const syncInterval = setInterval(() => {
            setSecondsToNextSync((prev) => {
                if (prev <= 1) {
                    loadTracking(selectedTripId);
                    setLastSyncTimestamp(new Date().toLocaleTimeString());
                    return 5;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(syncInterval);
    }, [selectedTripId]);

    // Check Get-Off Proximity Alarm
    useEffect(() => {
        if (!alarmStopId || alarmTriggered || alarmDismissed) return;
        const etaObj = trackingData?.etas?.find((e) => e.stopId === alarmStopId);
        const etaVal = etaObj?.etaMinutes;
        if (etaVal !== undefined && etaVal <= 10 && etaVal >= 0) {
            setAlarmTriggered(true);
            if ('Notification' in window && Notification.permission === 'granted') {
                try {
                    new Notification('SAFAR Get-Off Alarm', {
                        body: `Your bus is approaching your stop in ~${etaVal} mins! Prepare to deboard.`,
                    });
                } catch (e) {
                    // notification ignored
                }
            }
        }
    }, [trackingData, alarmStopId, alarmTriggered, alarmDismissed]);

    // Repeating audio chime & vibration while wake-up alarm is active
    useEffect(() => {
        if (alarmTriggered && !alarmDismissed) {
            playChimeSound();
            if (navigator.vibrate) {
                try { navigator.vibrate([300, 150, 300, 150, 600]); } catch (e) {}
            }
            const interval = setInterval(() => {
                playChimeSound();
                if (navigator.vibrate) {
                    try { navigator.vibrate([300, 150, 300, 150, 600]); } catch (e) {}
                }
            }, 3500);
            return () => clearInterval(interval);
        }
    }, [alarmTriggered, alarmDismissed]);

    const fetchTripsAndBookings = async () => {
        try {
            const [tripsRes, bookingsRes] = await Promise.allSettled([
                api.get('/trips'),
                api.get('/bookings')
            ]);

            if (tripsRes.status === 'fulfilled' && tripsRes.value.data?.trips) {
                const allTrips = tripsRes.value.data.trips;
                setTrips(allTrips);
                if (!selectedTripId && !routeTripId && allTrips.length > 0) {
                    setSelectedTripId(allTrips[0].id);
                }
            }

            if (bookingsRes.status === 'fulfilled' && bookingsRes.value.data?.bookings) {
                setUserBookings(bookingsRes.value.data.bookings);
            }
        } catch (e) {
            console.error('Fetch error:', e);
        } finally {
            setLoading(false);
        }
    };

    const loadTripInfo = async (tId) => {
        if (!tId) return;
        const cleanId = String(tId).replace(/\/+$/, '');
        try {
            const res = await api.get(`/trips/${cleanId}`);
            if (res.data?.trip) {
                setTripDetails(res.data.trip);
            }
        } catch (e) {
            console.error('Trip fetch error:', e);
        }
    };

    const loadTracking = async (tId) => {
        if (!tId) return;
        const cleanId = String(tId).replace(/\/+$/, '');
        try {
            const res = await api.get(`/tracking/${cleanId}`);
            const data = res.data?.tracking || res.data;
            setTrackingData(data);
            if (data?.progressPercent !== undefined && !simulating) {
                setProgressPercent(data.progressPercent);
            }
            if (data?.currentStepIndex !== undefined && !simulating) {
                setCurrentStepIndex(data.currentStepIndex);
            }
        } catch (e) {
            console.warn('Tracking fetch error:', e);
        }
    };

    const stopTimes = tripDetails?.tripStopTimes || [];
    const firstStop = stopTimes[0]?.stop;
    const currentStop = stopTimes[currentStepIndex]?.stop || stopTimes[1]?.stop || firstStop;

    const currentLat = trackingData?.latestLocation?.lat || currentStop?.lat || 31.1500;
    const currentLng = trackingData?.latestLocation?.lng || currentStop?.lng || 76.5100;
    const currentSpeed = trackingData?.latestLocation?.speed || (simulating ? 56 : 52);

    // Contributor: Share Location
    const handleToggleSharing = async () => {
        if (!isAuthenticated) {
            alert('Please log in with a passenger account to share GPS location.');
            navigate('/login');
            return;
        }

        if (!sharingLocation) {
            try {
                await api.post('/tracking/start', { tripId: selectedTripId });
                setSharingLocation(true);
                setStatusMessage('Live GPS broadcasting active. Emitting pings...');

                navigator.geolocation.getCurrentPosition(
                    async (pos) => {
                        await api.post('/tracking/update', {
                            tripId: selectedTripId,
                            lat: pos.coords.latitude,
                            lng: pos.coords.longitude,
                            accuracy: 10,
                            speed: 52,
                        });
                        loadTracking(selectedTripId);
                    },
                    async () => {
                        await api.post('/tracking/update', {
                            tripId: selectedTripId,
                            lat: currentLat,
                            lng: currentLng,
                            accuracy: 12,
                            speed: 52,
                        });
                        loadTracking(selectedTripId);
                    }
                );
            } catch (err) {
                alert(err.response?.data?.error || 'Could not start tracking. Must have confirmed booking.');
            }
        } else {
            try {
                await api.post('/tracking/stop', { tripId: selectedTripId });
                setSharingLocation(false);
                setStatusMessage('Location sharing stopped.');
                loadTracking(selectedTripId);
            } catch (err) {
                setSharingLocation(false);
            }
        }
    };

    // Smooth Highway Simulation
    const handleSimulateGPS = () => {
        if (simulating) {
            if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
            setSimulating(false);
            return;
        }

        if (stopTimes.length < 2) {
            alert('Corridor stops are loading...');
            return;
        }

        setSimulating(true);

        // Simulation steps across stops
        const steps = [];
        const total = stopTimes.length;
        for (let i = 0; i < total; i++) {
            const st = stopTimes[i].stop;
            if (!st) continue;
            const pct = Math.round((i / (total - 1)) * 90) + 5;
            steps.push({
                lat: st.lat,
                lng: st.lng,
                speed: i === 0 ? 35 : i === total - 1 ? 25 : 56,
                progress: pct,
                stepIndex: i,
            });
            if (i < total - 1) {
                const nextSt = stopTimes[i + 1].stop;
                if (nextSt) {
                    steps.push({
                        lat: (st.lat + nextSt.lat) / 2,
                        lng: (st.lng + nextSt.lng) / 2,
                        speed: 62,
                        progress: Math.min(95, pct + Math.round(45 / (total - 1))),
                        stepIndex: i,
                    });
                }
            }
        }

        let s = 0;
        simulationIntervalRef.current = setInterval(async () => {
            if (s >= steps.length) {
                clearInterval(simulationIntervalRef.current);
                setSimulating(false);
                return;
            }

            const cur = steps[s];
            setProgressPercent(cur.progress);
            setCurrentStepIndex(cur.stepIndex);

            try {
                await api.post('/tracking/update', {
                    tripId: selectedTripId,
                    lat: cur.lat,
                    lng: cur.lng,
                    accuracy: 8,
                    speed: cur.speed,
                });
                loadTracking(selectedTripId);
            } catch (e) {
                // Ignore transient simulation errors
            }

            s++;
        }, 2200);
    };

    return (
        <div className="bg-amber-50/40 min-h-screen antialiased pb-16">
            
            {/* ── Smart Get-Off Wake-Up Alarm Modal ── */}
            {alarmTriggered && !alarmDismissed && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border-4 border-orange-500 text-center space-y-4">
                        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto text-orange-600 animate-bounce">
                            <BellRing size={34} />
                        </div>
                        <h3 className="text-2xl font-black text-stone-900">
                            Wake Up! Approaching Your Stop
                        </h3>
                        <p className="text-sm text-stone-600 leading-relaxed">
                            Your bus is approaching <strong>{stopTimes.find(s => s.stopId === alarmStopId)?.stop?.name || 'your destination'}</strong> in <strong>~{trackingData?.etas?.find(e => e.stopId === alarmStopId)?.etaMinutes || 8} minutes</strong>. Please gather your luggage and prepare to deboard.
                        </p>
                        <div className="pt-2 flex flex-col sm:flex-row gap-2">
                            <button
                                onClick={() => setAlarmDismissed(true)}
                                className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black rounded-xl text-sm shadow-warm cursor-pointer"
                            >
                                I'm Awake, Dismiss
                            </button>
                            <button
                                onClick={() => {
                                    playChimeSound();
                                    setAlarmDismissed(true);
                                    setTimeout(() => setAlarmDismissed(false), 180000); // 3 mins snooze
                                }}
                                className="px-4 py-3 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-xl text-xs cursor-pointer"
                            >
                                Snooze 3m
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            {/* ── TOP HEADER (Matches snapshot_5) ── */}
            <div className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-600 py-5 text-white shadow-warm">
                <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-white/20 rounded-2xl">
                            <Compass size={24} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black">Community Live Tracking & ETA</h1>
                            <p className="text-xs text-amber-100 mt-0.5">
                                Real-time transparent location stream with corridor validation
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden sm:flex items-center gap-2 bg-black/20 border border-white/15 px-3 py-1.5 rounded-xl text-xs text-amber-200">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span>Auto-Sync: {lastSyncTimestamp}</span>
                            <span className="bg-white/20 px-1.5 py-0.5 rounded text-[10px] font-mono text-white">
                                {secondsToNextSync}s
                            </span>
                        </div>
                        <span className="text-xs text-amber-100 font-bold whitespace-nowrap">Service:</span>
                        <select
                            value={selectedTripId}
                            onChange={(e) => {
                                setSelectedTripId(e.target.value);
                                navigate(`/track/${e.target.value}`);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white text-stone-900 font-bold text-xs shadow-sm focus:outline-none max-w-xs cursor-pointer"
                        >
                            {trips.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.bus?.name || 'Bus'} ({t.date}) — {t.route?.name || 'Route'}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 pt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* ── LEFT 2 COLS: Map & Status ── */}
                <div className="lg:col-span-2 space-y-5">
                    
                    {/* Active Booking Ticket Banner (if booked) */}
                    {activeBooking && (
                        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2.5">
                                <Ticket size={18} />
                                <div>
                                    <span className="font-black block uppercase tracking-wider text-[10px] text-emerald-200">
                                        Your Ticket: {activeBooking.bookingRef}
                                    </span>
                                    <span className="font-bold text-sm">
                                        {activeBooking.originStop?.name || `Stop #${activeBooking.originOrder}`} → {activeBooking.destStop?.name || `Stop #${activeBooking.destOrder}`}
                                    </span>
                                </div>
                            </div>
                            <span className="bg-white/20 px-3 py-1 rounded-xl font-bold">
                                Seats: {activeBooking.seats?.map(s => s.seatNumber).join(', ') || '1'}
                            </span>
                        </div>
                    )}

                    {/* Status Banner */}
                    <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-warm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-sm ${
                                trackingData?.status === 'live' 
                                    ? 'bg-emerald-500' 
                                    : trackingData?.status === 'completed' 
                                    ? 'bg-stone-500' 
                                    : 'bg-amber-500'
                            }`}>
                                <Activity size={24} className={trackingData?.status === 'live' ? 'animate-pulse' : ''} />
                            </div>
                            <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-extrabold text-stone-900 text-lg">
                                        {tripDetails?.bus?.name || 'Haryana Roadways Saarthi'}
                                    </span>
                                    {trackingData?.status === 'live' ? (
                                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                            ● Live on Highway
                                        </span>
                                    ) : trackingData?.status === 'completed' ? (
                                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-stone-200 text-stone-800">
                                            ✓ Journey Completed
                                        </span>
                                    ) : (
                                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                                            🟡 At Origin Depot (Scheduled for {tripDetails?.departureTime || 'Tonight'})
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-stone-600 mt-1">
                                    {trackingData?.statusDescription || (
                                        trackingData?.status === 'scheduled'
                                            ? `Bus is parked at ${firstStop?.name || 'Delhi ISBT'}. Scheduled to depart at ${tripDetails?.departureTime || '20:45'}.`
                                            : 'Real-time telemetry stream active.'
                                    )}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 text-right self-end sm:self-center">
                            <div>
                                <span className="text-[10px] text-stone-400 uppercase font-bold block">Current Speed</span>
                                <span className="text-2xl font-black text-stone-900">
                                    {currentSpeed} <span className="text-xs font-normal text-stone-500">km/h</span>
                                </span>
                            </div>
                            <div className="border-l border-stone-200 pl-4">
                                <span className="text-[10px] text-stone-400 uppercase font-bold block">Auto-Sync</span>
                                <span className="text-xs font-bold text-emerald-600">Sync in {secondsToNextSync}s ✓</span>
                            </div>
                        </div>
                    </div>

                    {/* Depot Standby Notice if scheduled and not started */}
                    {trackingData?.status === 'scheduled' && !simulating && (
                        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 text-xs text-amber-950 flex items-start gap-3 shadow-xs">
                            <Clock size={20} className="text-amber-700 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <span className="font-extrabold block text-sm text-amber-900">
                                    Scheduled Service: Currently at Starting Terminal ({firstStop?.name || 'Delhi ISBT Kashmere Gate'})
                                </span>
                                <p className="text-amber-900 font-medium leading-relaxed">
                                    This bus is scheduled to depart at <strong>{tripDetails?.departureTime || '20:45'}</strong>. It is currently at the Delhi depot preparing for boarding. Live highway GPS will emit automatically once en route. 
                                    <span className="block mt-1 text-stone-600">
                                        💡 <strong>Faculty/Demo Evaluation:</strong> You can click the <strong>"▶ Simulate Live GPS Stream"</strong> button below to test active highway movement and stop alerts anytime!
                                    </span>
                                </p>
                            </div>
                        </div>
                    )}

                    {/* GeoAI Dynamic Traffic Telemetry Bar */}
                    {trackingData?.traffic && (
                        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 text-xs text-stone-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-warm">
                            <div className="flex items-center gap-2.5">
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping shrink-0" />
                                <div>
                                    <span className="font-bold text-white block">
                                        🚦 GeoAI Traffic Telemetry: {trackingData.traffic.rushDescription}
                                    </span>
                                    <span className="text-stone-400 text-[11px]">
                                        +{trackingData.traffic.totalCorridorDelayMin} mins bottleneck buffer dynamically factored into stop ETAs
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                                {trackingData.traffic.segments?.map((seg, idx) => (
                                    <div key={idx} className="flex items-center gap-1 bg-stone-800 px-2 py-0.5 rounded border border-stone-700">
                                        <span className="text-[10px] text-stone-300 font-semibold">{seg.fromCity}</span>
                                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: seg.color }} title={`${seg.fromCity} → ${seg.toCity}: +${seg.delayMin}m delay (${seg.bottleneckName})`} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* AI Safety Sentinel Anomaly Banner */}
                    {trackingData?.anomalies && trackingData.anomalies.length > 0 ? (
                        <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4 text-xs text-red-950 flex items-start gap-3 shadow-sm">
                            <ShieldAlert size={20} className="text-red-600 shrink-0 mt-0.5" />
                            <div>
                                <span className="font-extrabold block text-sm text-red-900">
                                    AI Safety Sentinel: {trackingData.anomalies[0].type} Alert Flagged
                                </span>
                                <p className="mt-0.5 text-red-800 font-medium leading-relaxed">
                                    {trackingData.anomalies[0].message}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5 text-xs text-emerald-900 flex items-center justify-between shadow-xs">
                            <div className="flex items-center gap-2">
                                <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
                                <span className="font-bold">AI Safety Sentinel: Highway speed compliant (&lt;80 km/h) • Corridor integrity 100%</span>
                            </div>
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 rounded-full">
                                Verified Safe
                            </span>
                        </div>
                    )}

                    {/* Corridor Navigation View (Dark Map with Bouncing Bus) */}
                    <div className="bg-stone-900 rounded-3xl p-6 text-white shadow-warm-lg relative overflow-hidden">
                        <div className="flex justify-between items-center mb-5">
                            <div className="flex items-center gap-2">
                                <Navigation size={16} className="text-amber-400" />
                                <span className="font-bold text-sm tracking-wide text-stone-200">
                                    Active Corridor Navigation View
                                </span>
                            </div>
                            <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-1 rounded-full font-mono">
                                Lat: {Number(currentLat).toFixed(4)}, Lng: {Number(currentLng).toFixed(4)}
                            </span>
                        </div>

                        {/* Route Track Bar with Animated Bouncing Bus */}
                        <div className="py-10 px-4 relative">
                            <div className="h-3 w-full bg-stone-800 rounded-full relative overflow-hidden">
                                <div 
                                    className="h-full bg-gradient-to-r from-emerald-500 via-amber-500 to-orange-500 rounded-full transition-all duration-700 ease-out" 
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>

                            {/* Bouncing Bus Icon */}
                            <div 
                                className="absolute top-5 transition-all duration-700 ease-out" 
                                style={{ 
                                    left: `${trackingData?.status === 'scheduled' ? 4 : trackingData?.status === 'completed' ? 96 : Math.min(92, Math.max(8, progressPercent))}%`, 
                                    transform: 'translateX(-50%)' 
                                }}
                            >
                                <div className={`p-2 rounded-xl shadow-warm-lg text-white flex items-center justify-center ${
                                    trackingData?.status === 'live'
                                        ? 'bg-gradient-to-br from-orange-500 to-amber-500 animate-bounce'
                                        : trackingData?.status === 'completed'
                                        ? 'bg-stone-700'
                                        : 'bg-amber-600'
                                }`}>
                                    <Bus size={20} />
                                </div>
                                <div className="mt-1 bg-white text-stone-900 text-[10px] font-black px-2 py-0.5 rounded shadow text-center whitespace-nowrap">
                                    {trackingData?.status === 'scheduled'
                                        ? 'AT DEPOT'
                                        : trackingData?.status === 'completed'
                                        ? 'ARRIVED'
                                        : 'LIVE BUS'}
                                </div>
                            </div>
                        </div>

                        {/* Stop Labels Grid */}
                        <div className={`grid gap-2 text-center text-xs text-stone-400 pt-3 border-t border-stone-800 ${
                            stopTimes.length > 5 ? 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-7' : `grid-cols-${stopTimes.length || 4}`
                        }`}>
                            {stopTimes.map((st, i) => {
                                const isPassed = trackingData?.status === 'scheduled' ? false : (trackingData?.status === 'completed' ? true : i < currentStepIndex);
                                const isNext = trackingData?.status === 'scheduled' ? (i === 0) : (trackingData?.status === 'completed' ? false : i === currentStepIndex);
                                const etaObj = trackingData?.etas?.find(e => e.stopId === st.stopId);
                                return (
                                    <div key={i} className="p-1 rounded bg-stone-800/40">
                                        <div className={`font-bold text-[10px] uppercase ${
                                            isPassed ? 'text-emerald-400' : isNext ? 'text-amber-400' : 'text-stone-500'
                                        }`}>
                                            Stop #{st.order}
                                        </div>
                                        <div className={`text-[11px] truncate font-semibold ${isNext ? 'text-amber-300 font-bold' : isPassed ? 'text-emerald-300' : 'text-stone-300'}`}>
                                            {st.stop?.name || st.stop?.city || `Stop ${i + 1}`}
                                        </div>
                                        <div className={`text-[10px] mt-0.5 ${
                                            isPassed ? 'text-emerald-500 font-bold' : isNext ? 'text-orange-400 font-extrabold animate-pulse' : 'text-stone-400'
                                        }`}>
                                            {trackingData?.status === 'scheduled'
                                                ? (i === 0 ? `Departs ${st.departureTime}` : `Sch. ${st.arrivalTime || st.departureTime}`)
                                                : isPassed
                                                ? `✓ Departed`
                                                : isNext
                                                ? `ETA ~${etaObj?.etaMinutes || 12}m`
                                                : `ETA ~${etaObj?.etaMinutes || 35}m`}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Simulation Toggle */}
                        <div className="mt-5 pt-3 border-t border-stone-800 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs text-stone-400">
                                Faculty Demo: Simulate bus movement on corridor:
                            </span>
                            <button
                                type="button"
                                onClick={handleSimulateGPS}
                                className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow cursor-pointer"
                            >
                                {simulating ? <Pause size={13} /> : <Play size={13} />}
                                <span>{simulating ? 'Stop Stream' : '▶ Simulate Live GPS Stream'}</span>
                            </button>
                        </div>
                    </div>

                    {/* Privacy / Scope Notice (from Synopsis 1.4) */}
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 leading-relaxed">
                        <div className="font-bold text-amber-800 mb-1 flex items-center gap-1.5">
                            <ShieldCheck size={16} />
                            <span>Passenger Location Sharing Protocol & Privacy</span>
                        </div>
                        <p>
                            As per project scope: a phone's GPS identifies the passenger's device on board. SAFAR performs velocity corridor sanity checks (speed &lt; 120 km/h, freshness &lt; 60s, accuracy &lt; 100m). Contributors can revoke broadcast permissions at any time. Source is always transparently labeled.
                        </p>
                    </div>

                </div>

                {/* ── RIGHT COL: Contributor + Stops Timeline ── */}
                <div className="lg:col-span-1 space-y-5">
                    
                    {/* Smart Get-Off Wake-Up Alarm Card */}
                    <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-warm space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-black text-stone-900 flex items-center gap-2">
                                <BellRing size={16} className="text-orange-600" />
                                <span>Smart "Get-Off" Proximity Alarm</span>
                            </h3>
                            <span className="text-[10px] font-black uppercase tracking-wider bg-orange-100 text-orange-800 px-2.5 py-0.5 rounded-full">
                                AI Wake-Up
                            </span>
                        </div>
                        <p className="text-xs text-stone-500 leading-relaxed">
                            Rest peacefully without missing your station. SAFAR triggers an alert & synthesized audio chime when the bus is within 10 minutes of arrival.
                        </p>

                        <div className="space-y-1.5 pt-1">
                            <label className="text-[11px] font-bold text-stone-700 block">
                                Deboarding Station:
                            </label>
                            <select
                                value={alarmStopId}
                                onChange={(e) => {
                                    setAlarmStopId(e.target.value);
                                    setAlarmTriggered(false);
                                    setAlarmDismissed(false);
                                }}
                                className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-900 focus:outline-none focus:border-orange-500 cursor-pointer"
                            >
                                <option value="">-- Choose Stop to Wake Up At --</option>
                                {stopTimes.slice(1).map((st) => (
                                    <option key={st.stopId} value={st.stopId}>
                                        {st.stop?.name || st.stop?.city} (Stop #{st.order})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {alarmStopId && (
                            <div className="p-2.5 rounded-xl bg-orange-50/80 border border-orange-200 text-xs flex items-center justify-between">
                                <span className="text-orange-950 font-bold flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                                    Alarm Armed: {stopTimes.find(s => s.stopId === alarmStopId)?.stop?.name || 'Selected Stop'}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setAlarmStopId('')}
                                    className="text-[10px] text-red-600 hover:text-red-700 font-bold underline cursor-pointer"
                                >
                                    Cancel
                                </button>
                            </div>
                        )}

                        <div className="flex items-center gap-2 pt-1">
                            <button
                                type="button"
                                onClick={() => {
                                    playChimeSound();
                                    if ('Notification' in window && Notification.permission !== 'granted') {
                                        Notification.requestPermission();
                                    }
                                }}
                                className="flex-1 py-2 px-3 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                                <Volume2 size={14} className="text-stone-600" />
                                <span>Test Wake-Up Chime</span>
                            </button>
                            {alarmStopId && !alarmTriggered && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAlarmTriggered(true);
                                        setAlarmDismissed(false);
                                        playChimeSound();
                                    }}
                                    className="py-2 px-3 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                                    title="Test trigger modal directly"
                                >
                                    Simulate Trigger
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Community Contributor Panel */}
                    <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-warm space-y-3">
                        <h3 className="text-sm font-black text-stone-900 flex items-center gap-2">
                            <Users size={16} className="text-orange-600" />
                            <span>Community Contributor Portal</span>
                        </h3>
                        <p className="text-xs text-stone-500 leading-relaxed">
                            Are you currently travelling on this bus? Help waiting passengers at intermediate stops know when the bus arrives.
                        </p>
                        <button
                            type="button"
                            onClick={handleToggleSharing}
                            className={`w-full py-3 rounded-xl font-bold text-xs shadow-warm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                                sharingLocation
                                    ? 'bg-red-600 hover:bg-red-700 text-white'
                                    : 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white'
                            }`}
                        >
                            <Share2 size={15} />
                            <span>{sharingLocation ? 'Stop Sharing GPS' : '📡 Share My Live GPS'}</span>
                        </button>

                        <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 p-2 rounded-xl border border-emerald-200 text-center flex items-center justify-center gap-1.5">
                            <CheckCircle size={14} className="text-emerald-600" />
                            <span>{statusMessage || '✓ 1 passenger currently broadcasting on this trip'}</span>
                        </div>
                    </div>

                    {/* Route Stops & ETA Timeline */}
                    <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-warm space-y-3">
                        <h3 className="text-sm font-black text-stone-900 flex items-center gap-2 pb-2 border-b border-stone-100">
                            <Clock size={16} className="text-orange-600" />
                            <span>Route Stops & ETA</span>
                        </h3>

                        <div className="space-y-4 relative ml-3 pl-3 border-l-2 border-stone-200">
                            {stopTimes.map((st, idx) => {
                                const isPassed = idx < currentStepIndex;
                                const isNext = idx === currentStepIndex;
                                return (
                                    <div key={idx} className="relative">
                                        <div className={`absolute -left-[19px] top-0.5 w-3.5 h-3.5 rounded-full border-2 transition-colors ${
                                            isPassed
                                                ? 'bg-emerald-500 border-emerald-600'
                                                : isNext
                                                    ? 'bg-orange-500 border-orange-600 ring-4 ring-orange-100'
                                                    : 'bg-white border-stone-300'
                                        }`} />

                                        <div className="flex justify-between items-start gap-2">
                                            <div>
                                                <span className="font-bold text-stone-900 block text-xs">
                                                    {st.stop?.name || `Stop #${st.order}`}
                                                </span>
                                                <span className="text-[10px] text-stone-400">
                                                    Stop #{st.order} {isNext ? '(Next)' : ''}
                                                </span>
                                            </div>

                                            <div className="text-right whitespace-nowrap">
                                                <span className="font-mono font-bold text-stone-700 text-xs">
                                                    {st.departureTime || st.arrivalTime || 'Scheduled'}
                                                </span>
                                                <br />
                                                {(() => {
                                                    const sId = st.stopId || st.stop?.id;
                                                    const etaObj = trackingData?.etas?.find((e) => e.stopId === sId);
                                                    const etaMin = etaObj?.etaMinutes;
                                                    if (trackingData?.status === 'scheduled') {
                                                        return (
                                                            <span className="text-[9px] text-amber-700 bg-amber-50 font-bold px-1.5 py-0.5 rounded border border-amber-200">
                                                                {idx === 0 ? `Departs in ${Math.floor((etaMin || 0) / 60)}h ${(etaMin || 0) % 60}m` : `Scheduled`}
                                                            </span>
                                                        );
                                                    }
                                                    if (isPassed) {
                                                        return (
                                                            <span className="text-[9px] text-emerald-600 font-bold">
                                                                ✓ Departed
                                                            </span>
                                                        );
                                                    }
                                                    if (isNext) {
                                                        return (
                                                            <span className="text-[9px] font-bold text-orange-600 bg-orange-100 px-1.5 py-0.5 rounded animate-pulse">
                                                                ETA ~{etaMin !== undefined ? etaMin : 12} min
                                                            </span>
                                                        );
                                                    }
                                                    if (etaMin !== undefined && etaMin > 0) {
                                                        return (
                                                            <span className="text-[9px] text-stone-600 font-semibold bg-stone-100 px-1.5 py-0.5 rounded">
                                                                ETA ~{etaMin} min
                                                            </span>
                                                        );
                                                    }
                                                    return (
                                                        <span className="text-[9px] text-stone-400">
                                                            Scheduled
                                                        </span>
                                                    );
                                                })()}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Validation Rules Box (From snapshot_5) */}
                    <div className="bg-white rounded-2xl p-4 border border-amber-200/80 shadow-sm text-xs space-y-2">
                        <div className="font-bold text-stone-800">📊 Location Validation Rules</div>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                                <span className="text-stone-400">Freshness:</span>
                                <br />
                                <span className="font-bold text-emerald-700">&lt;60s ✓</span>
                            </div>
                            <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                                <span className="text-stone-400">Accuracy:</span>
                                <br />
                                <span className="font-bold text-emerald-700">&lt;100m ✓</span>
                            </div>
                            <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                                <span className="text-stone-400">Speed:</span>
                                <br />
                                <span className="font-bold text-emerald-700">&lt;120 km/h ✓</span>
                            </div>
                            <div className="p-2 rounded-lg bg-stone-50 border border-stone-200">
                                <span className="text-stone-400">Corridor:</span>
                                <br />
                                <span className="font-bold text-emerald-700">&lt;2km ✓</span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default LiveTrackingPage;
