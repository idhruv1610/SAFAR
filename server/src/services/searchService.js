// ──────────────────────────────────────────────
// SAFAR — Intermediate-Stop Search Service
// ──────────────────────────────────────────────
import { trips, stops, findRouteById, findBusById, findStopById, findFare, calculateSegmentFare } from '../models/store.js';
import { predictCrowdOccupancy } from './crowdPredictionService.js';
import { evaluateTripAccessibility } from './accessibilityService.js';

function resolveStopId(query) {
    if (!query) return null;
    const direct = stops.find((s) => s.id === query);
    if (direct) return direct.id;
    const q = query.trim().toLowerCase();
    const match = stops.find((s) => 
        s.city.toLowerCase() === q || 
        s.name.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q)
    );
    return match ? match.id : query;
}

/**
 * Search trips where `originQuery` appears BEFORE `destQuery`
 * in the route's stop order, boarding is allowed at origin,
 * and drop-off is allowed at destination.
 */
export function searchTrips(originQuery, destQuery, date) {
    const originStopId = resolveStopId(originQuery);
    const destStopId = resolveStopId(destQuery);
    const results = [];
    for (const trip of trips) {
        // Filter by date
        if (trip.date !== date)
            continue;
        // Skip cancelled trips
        if (trip.status === 'cancelled')
            continue;
        const route = findRouteById(trip.routeId);
        if (!route)
            continue;
        // Find origin and destination in route's stop list
        const originRS = route.stops.find((rs) => rs.stopId === originStopId);
        const destRS = route.stops.find((rs) => rs.stopId === destStopId);
        if (!originRS || !destRS)
            continue;
        // Origin must come before destination
        if (originRS.order >= destRS.order)
            continue;
        // Check boarding/drop-off flags
        if (!originRS.boardingAllowed)
            continue;
        if (!destRS.dropOffAllowed)
            continue;
        const bus = findBusById(trip.busId);
        if (!bus)
            continue;
        const originStop = findStopById(originStopId);
        const destStop = findStopById(destStopId);
        if (!originStop || !destStop)
            continue;
        // Get schedule times
        const originTime = trip.tripStopTimes.find((t) => t.stopId === originStopId);
        const destTime = trip.tripStopTimes.find((t) => t.stopId === destStopId);
        // Get fare differentiated by route segment and bus type (Standard vs Volvo vs AC vs Semi-Sleeper)
        const fareAmount = calculateSegmentFare(route.id, originRS.order, destRS.order, bus.type);

        // Calculate if departed at origin boarding point based on current local clock
        const now = new Date();
        const todayLocal = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        const nowHM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const depTime = originTime?.departureTime || trip.departureTime || '00:00';

        let isDeparted = false;
        if (trip.date < todayLocal) {
            isDeparted = true;
        } else if (trip.date === todayLocal) {
            isDeparted = depTime <= nowHM;
        }

        const crowd = predictCrowdOccupancy(trip.id, originRS.order, destRS.order);
        const accessibility = evaluateTripAccessibility(trip.id, originStopId, destStopId);

        results.push({
            trip,
            route,
            bus,
            originStop,
            destStop,
            originOrder: originRS.order,
            destOrder: destRS.order,
            originDeparture: originTime?.departureTime || '',
            destArrival: destTime?.arrivalTime || '',
            fare: fareAmount,
            isDeparted,
            crowd,
            accessibility,
        });
    }
    return results;
}
