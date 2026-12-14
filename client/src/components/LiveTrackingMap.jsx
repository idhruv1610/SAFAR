import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Navigation, Compass, MapPin } from 'lucide-react';

const LiveTrackingMap = ({
    stops = [],
    currentLocation = { lat: 29.6857, lng: 76.9905, speed: 50, note: 'Near Karnal' },
    userBooking = null,
    onCenterBus = null
}) => {
    const mapContainerRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const busMarkerRef = useRef(null);
    const polylinePassedRef = useRef(null);
    const polylineUpcomingRef = useRef(null);
    const stopMarkersRef = useRef([]);

    useEffect(() => {
        if (!mapContainerRef.current) return;

        // Initialize Leaflet Map if not already initialized
        if (!mapInstanceRef.current) {
            const defaultCenter = [currentLocation.lat || 29.6857, currentLocation.lng || 76.9905];
            const map = L.map(mapContainerRef.current, {
                center: defaultCenter,
                zoom: 9,
                zoomControl: false,
                attributionControl: false
            });

            // Modern CartoDB Voyager tiles (clean, professional road network styling)
            L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
                maxZoom: 19,
                subdomains: 'abcd',
            }).addTo(map);

            // Add Zoom Control to bottom-right
            L.control.zoom({ position: 'bottomright' }).addTo(map);

            mapInstanceRef.current = map;
        }

        const map = mapInstanceRef.current;

        // Remove old stop markers
        stopMarkersRef.current.forEach(m => map.removeLayer(m));
        stopMarkersRef.current = [];

        // Build valid coordinate points from stops
        const stopCoords = [];
        stops.forEach((st, idx) => {
            const stop = st.stop;
            if (!stop || stop.lat == null || stop.lng == null) return;
            const latLng = [stop.lat, stop.lng];
            stopCoords.push({ ...st, latLng });

            const isUserOrigin = userBooking && (userBooking.originStopId === stop.id || userBooking.originOrder === st.order);
            const isUserDest = userBooking && (userBooking.destStopId === stop.id || userBooking.destOrder === st.order);

            // Custom HTML Station Icon
            let badgeColor = 'bg-stone-800 text-white border-stone-600';
            let labelText = `Stop #${st.order}`;
            let pingRing = '';

            if (isUserOrigin) {
                badgeColor = 'bg-emerald-600 text-white border-emerald-400 ring-4 ring-emerald-200';
                labelText = 'Your Boarding Stop';
                pingRing = '<span class="absolute -top-1 -right-1 flex h-3 w-3"><span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span></span>';
            } else if (isUserDest) {
                badgeColor = 'bg-orange-600 text-white border-orange-400 ring-4 ring-orange-200';
                labelText = 'Your Destination';
            } else if (idx === 0) {
                badgeColor = 'bg-amber-600 text-white border-amber-400';
                labelText = 'Origin Terminal';
            } else if (idx === stops.length - 1) {
                badgeColor = 'bg-red-600 text-white border-red-400';
                labelText = 'Final Destination';
            }

            const iconHtml = `
                <div class="relative flex items-center justify-center cursor-pointer group">
                    ${pingRing}
                    <div class="w-7 h-7 rounded-full border-2 ${badgeColor} font-black text-[11px] shadow-lg flex items-center justify-center transition-transform group-hover:scale-125">
                        ${st.order}
                    </div>
                    <div class="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-stone-900/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded shadow pointer-events-none whitespace-nowrap opacity-90 transition-opacity">
                        ${stop.city || stop.name}
                    </div>
                </div>
            `;

            const customIcon = L.divIcon({
                html: iconHtml,
                className: 'custom-station-pin',
                iconSize: [28, 28],
                iconAnchor: [14, 14]
            });

            const marker = L.marker(latLng, { icon: customIcon }).addTo(map);

            // Rich Tooltip Popup
            marker.bindPopup(`
                <div class="p-2 space-y-1 text-xs">
                    <div class="font-bold text-sm text-stone-900">${stop.name}</div>
                    <div class="text-[11px] text-stone-500 font-medium">City: <span class="text-stone-800 font-bold">${stop.city}</span> (${stop.state})</div>
                    <div class="text-[11px] text-stone-500">Scheduled Time: <span class="font-mono font-bold text-orange-600">${st.departureTime || st.arrivalTime || 'On Route'}</span></div>
                    <div class="pt-1 mt-1 border-t border-stone-200 text-[10px] font-bold text-amber-800">${labelText}</div>
                </div>
            `);

            stopMarkersRef.current.push(marker);
        });

        // Draw Polylines (Route Corridor Line)
        if (stopCoords.length >= 2) {
            const allPoints = stopCoords.map(s => s.latLng);

            // Remove existing lines
            if (polylinePassedRef.current) map.removeLayer(polylinePassedRef.current);
            if (polylineUpcomingRef.current) map.removeLayer(polylineUpcomingRef.current);

            // Draw full route line
            polylinePassedRef.current = L.polyline(allPoints, {
                color: '#EA580C', // Orange
                weight: 5,
                opacity: 0.85,
                lineCap: 'round',
                lineJoin: 'round'
            }).addTo(map);

            // Fit bounds initially if first load
            if (stopMarkersRef.current.length > 0) {
                const group = new L.featureGroup(stopMarkersRef.current);
                map.fitBounds(group.getBounds().pad(0.15));
            }
        }

        return () => {
            // Cleanup on unmount handled gracefully
        };
    }, [stops, userBooking]);

    // Update Bus Marker Position whenever currentLocation updates
    useEffect(() => {
        const map = mapInstanceRef.current;
        if (!map || !currentLocation || currentLocation.lat == null || currentLocation.lng == null) return;

        const busLatLng = [currentLocation.lat, currentLocation.lng];

        if (!busMarkerRef.current) {
            const busHtml = `
                <div class="relative flex items-center justify-center">
                    <span class="absolute -inset-2 rounded-full bg-orange-400 opacity-75 animate-ping"></span>
                    <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600 border-2 border-white shadow-2xl text-white flex items-center justify-center font-bold text-base transform hover:scale-110 transition-transform">
                        🚌
                    </div>
                    <div class="absolute -top-7 left-1/2 -translate-x-1/2 bg-gradient-to-r from-orange-600 to-amber-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md whitespace-nowrap tracking-wide border border-white/50">
                        ${currentLocation.speed || 50} km/h
                    </div>
                </div>
            `;

            const busIcon = L.divIcon({
                html: busHtml,
                className: 'custom-bus-marker',
                iconSize: [40, 40],
                iconAnchor: [20, 20]
            });

            busMarkerRef.current = L.marker(busLatLng, { icon: busIcon, zIndexOffset: 1000 }).addTo(map);
            busMarkerRef.current.bindPopup(`
                <div class="p-2 text-xs">
                    <div class="font-black text-sm text-orange-600">🚌 SAFAR Live Bus</div>
                    <div class="text-[11px] font-semibold text-stone-700 mt-1">Status: <span class="text-emerald-600">Active On Route</span></div>
                    <div class="text-[11px] font-semibold text-stone-700">Speed: <span class="font-mono font-bold">${currentLocation.speed || 50} km/h</span></div>
                    <div class="text-[10px] text-stone-400 mt-1">${currentLocation.note || 'Broadcasting GPS Location'}</div>
                </div>
            `);
        } else {
            busMarkerRef.current.setLatLng(busLatLng);
        }
    }, [currentLocation]);

    const handleCenterOnBus = () => {
        if (mapInstanceRef.current && currentLocation && currentLocation.lat) {
            mapInstanceRef.current.flyTo([currentLocation.lat, currentLocation.lng], 12, { duration: 1.2 });
        }
    };

    const handleFitEntireRoute = () => {
        if (mapInstanceRef.current && stopMarkersRef.current.length > 0) {
            const group = new L.featureGroup(stopMarkersRef.current);
            mapInstanceRef.current.fitBounds(group.getBounds().pad(0.15));
        }
    };

    return (
        <div className="relative w-full rounded-3xl overflow-hidden border-2 border-amber-300 shadow-warm-xl bg-stone-100">
            {/* Map Container */}
            <div 
                ref={mapContainerRef} 
                className="w-full h-[450px] sm:h-[500px] z-0" 
            />

            {/* Floating Top Controls Overlay */}
            <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
                <div className="bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-2xl shadow-md border border-amber-200 flex items-center gap-2 text-xs font-bold text-stone-800">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>Live GPS Telemetry</span>
                </div>
                {userBooking && (
                    <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-3.5 py-1.5 rounded-2xl shadow-md font-bold text-xs flex items-center gap-1.5">
                        <span>Your Leg: {userBooking.originStopName || 'Start'} → {userBooking.destStopName || 'End'}</span>
                    </div>
                )}
            </div>

            {/* Floating Bottom Quick Action Overlays */}
            <div className="absolute bottom-4 left-4 z-10 flex items-center gap-2">
                <button
                    type="button"
                    onClick={handleCenterOnBus}
                    className="bg-white hover:bg-orange-50 text-stone-800 hover:text-orange-600 font-extrabold text-xs px-3.5 py-2 rounded-2xl shadow-lg border border-amber-200 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                    <Navigation size={14} className="text-orange-500" />
                    <span>Center Bus</span>
                </button>
                <button
                    type="button"
                    onClick={handleFitEntireRoute}
                    className="bg-white hover:bg-stone-50 text-stone-700 font-bold text-xs px-3.5 py-2 rounded-2xl shadow-lg border border-stone-200 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                    <Compass size={14} className="text-stone-500" />
                    <span>Fit Route</span>
                </button>
            </div>

            {/* Bottom Right Legend Indicator */}
            <div className="absolute bottom-4 right-14 z-10 hidden sm:flex items-center gap-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl shadow border border-stone-200 text-[11px] font-bold">
                <div className="flex items-center gap-1 text-emerald-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Boarding
                </div>
                <div className="flex items-center gap-1 text-orange-700">
                    <span className="w-2 h-2 rounded-full bg-orange-500"></span> Destination
                </div>
                <div className="flex items-center gap-1 text-stone-700">
                    <span className="w-2 h-2 rounded-full bg-stone-800"></span> Station
                </div>
            </div>
        </div>
    );
};

export default LiveTrackingMap;
