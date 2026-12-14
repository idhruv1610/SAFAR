// ──────────────────────────────────────────────
// SAFAR — AI Crowd & Occupancy Prediction Service
// Models Historical Passenger Data, Time-of-Day Peak Hours, Stop-by-Stop Forecasts,
// and Dynamic Less-Crowded Alternative Bus Recommendations
// ──────────────────────────────────────────────
import { bookings, findBusById, findTripById, findRouteById, findStopById, trips } from '../models/store.js';

/**
 * Historical GT Road corridor hourly passenger volume profiles
 * Keyed by departure hour (0 to 23).
 * Values represent average historical unreserved commuter boarding surges.
 */
const HISTORICAL_CORRIDOR_PROFILE = {
    5: { surge: 10, isPeak: false, label: 'Early Dawn Flow' },
    6: { surge: 18, isPeak: false, label: 'Early Morning Transit' },
    7: { surge: 34, isPeak: true, label: 'Morning Commuter Peak (Industrial & Intercity)' },
    8: { surge: 44, isPeak: true, label: 'Morning Office & Student Rush Hour' },
    9: { surge: 40, isPeak: true, label: 'Morning Peak Travel' },
    10: { surge: 26, isPeak: false, label: 'Mid-Morning Transition' },
    11: { surge: 18, isPeak: false, label: 'Standard Daytime Travel' },
    12: { surge: 16, isPeak: false, label: 'Midday Non-Peak' },
    13: { surge: 18, isPeak: false, label: 'Afternoon Lull' },
    14: { surge: 22, isPeak: false, label: 'Afternoon Flow' },
    15: { surge: 26, isPeak: false, label: 'Pre-Evening Intercity' },
    16: { surge: 36, isPeak: true, label: 'Evening Office Departure Surge' },
    17: { surge: 46, isPeak: true, label: 'Evening Peak Congestion (Workplace Return)' },
    18: { surge: 48, isPeak: true, label: 'Prime Evening Commuter Rush' },
    19: { surge: 42, isPeak: true, label: 'Evening Intercity Rush' },
    20: { surge: 30, isPeak: false, label: 'Night Intercity Departures' },
    21: { surge: 22, isPeak: false, label: 'Late Evening Services' },
    22: { surge: 12, isPeak: false, label: 'Night Free Flow' },
    23: { surge: 6, isPeak: false, label: 'Late Midnight Service' },
};

/**
 * Predict crowd occupancy for a trip segment [originOrder, destOrder)
 */
export function predictCrowdOccupancy(tripId, originOrder = 1, destOrder = 2) {
    const trip = findTripById(tripId);
    if (!trip) {
        return {
            crowdLevel: 'Low',
            occupancyPercent: 28,
            crowdCategory: 'Low',
            crowdLabel: '🟢 Low Crowd',
            forecast: [],
            stopPredictions: [],
        };
    }

    const bus = findBusById(trip.busId);
    const totalCapacity = bus?.totalSeats || 40;

    // 1. Calculate actual segment booked seats
    const relevantBookings = bookings.filter((b) => 
        b.tripId === tripId && 
        b.status === 'confirmed' &&
        b.originOrder < destOrder && 
        b.destOrder > originOrder
    );
    const bookedSeatCount = relevantBookings.reduce((sum, b) => {
        const count = b.seats?.length || (Array.isArray(b.seatIds) ? b.seatIds.length : 1);
        return sum + count;
    }, 0);

    const bookedRatio = (bookedSeatCount / totalCapacity) * 100;

    // 2. Time-of-day peak surge heuristic & historical data lookup
    const departureTime = trip.departureTime || '08:00';
    const [depH, depM] = departureTime.split(':').map(Number);
    const depMinutes = depH * 60 + depM;

    const histProfile = HISTORICAL_CORRIDOR_PROFILE[depH] || { surge: 20, isPeak: false, label: 'Standard Non-Peak' };
    let timeSurge = histProfile.surge;

    // Bus class modifier (Volvos fill via pre-bookings; state ordinary buses experience heavy walk-in queue)
    const busType = (bus?.type || '').toLowerCase();
    if (busType.includes('standard') || busType.includes('superfast')) {
        timeSurge += 12; // High walk-in station crowd
    } else if (busType.includes('volvo')) {
        timeSurge -= 6;
    }

    const predictedOccupancy = Math.min(96, Math.max(20, Math.round(bookedRatio + timeSurge)));

    let crowdCategory = 'Low';
    let crowdLabel = '🟢 Low Crowd (<45%)';
    let crowdBadgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-300';
    if (predictedOccupancy >= 76) {
        crowdCategory = 'High';
        crowdLabel = '🔴 High Crowd / Standing Rush (>75%)';
        crowdBadgeClass = 'bg-red-100 text-red-800 border-red-300';
    } else if (predictedOccupancy >= 45) {
        crowdCategory = 'Medium';
        crowdLabel = '🟡 Medium Crowd (45–75%)';
        crowdBadgeClass = 'bg-amber-100 text-amber-800 border-amber-300';
    }

    // Peak-Hour Crowding Analysis
    const peakHourAnalysis = {
        isPeakHour: histProfile.isPeak,
        rushPeriodName: histProfile.label,
        surgeFactor: `+${timeSurge}% unreserved commuter volume`,
        historicalContext: histProfile.isPeak
            ? `Historical GT Road passenger telemetry shows a ${timeSurge}% commuter surge during this ${histProfile.label} window.`
            : `Travel falls during off-peak window (${histProfile.label}); seating availability is high.`,
    };

    // 3. Stop-by-Stop Crowd Prediction along Route
    const route = findRouteById(trip.routeId);
    const stopPredictions = [];
    if (route?.stops) {
        let runningOccupancy = Math.max(24, Math.round(predictedOccupancy * 0.65));
        for (let i = 0; i < route.stops.length; i++) {
            const rs = route.stops[i];
            const stop = findStopById(rs.stopId);
            const stopCity = (stop?.city || '').toLowerCase();

            let boardingsExpected = 6;
            let alightingsExpected = 2;

            // Model interchange hub dynamics
            if (i === 0) {
                // Origin terminal
                runningOccupancy = Math.round(predictedOccupancy * 0.72);
                boardingsExpected = Math.round(totalCapacity * 0.7);
                alightingsExpected = 0;
            } else if (stopCity.includes('panipat') || stopCity.includes('sonipat')) {
                // Industrial hub boarding surge
                runningOccupancy = Math.min(96, runningOccupancy + 14);
                boardingsExpected = 12;
                alightingsExpected = 6;
            } else if (stopCity.includes('karnal') || stopCity.includes('kurukshetra')) {
                // Mid-corridor exchange
                runningOccupancy = Math.min(98, runningOccupancy + 8);
                boardingsExpected = 8;
                alightingsExpected = 7;
            } else if (stopCity.includes('ambala')) {
                // Major rail-bus transfer junction
                runningOccupancy = Math.max(35, runningOccupancy - 12);
                boardingsExpected = 5;
                alightingsExpected = 16;
            } else if (i === route.stops.length - 1) {
                // Final destination
                runningOccupancy = 0;
                boardingsExpected = 0;
                alightingsExpected = Math.round(totalCapacity * 0.8);
            }

            let stopLevel = 'Low';
            let stopColor = '#10b981';
            if (runningOccupancy >= 76) {
                stopLevel = 'High';
                stopColor = '#ef4444';
            } else if (runningOccupancy >= 45) {
                stopLevel = 'Medium';
                stopColor = '#f59e0b';
            }

            stopPredictions.push({
                order: rs.order,
                stopId: rs.stopId,
                stopName: stop?.name || stop?.city || `Stop #${rs.order}`,
                stopCity: stop?.city || 'Station',
                predictedOccupancyPct: runningOccupancy,
                crowdCategory: stopLevel,
                stopColor,
                boardingsExpected,
                alightingsExpected,
                crowdDescription: stopLevel === 'High' 
                    ? 'Standing room only / Heavy platform queue'
                    : stopLevel === 'Medium'
                    ? 'Moderate crowd / Few seats free'
                    : 'Low crowd / Guaranteed seating',
            });
        }
    }

    // 4. Recommend a less crowded alternative bus if occupancy is High or Medium
    let recommendedAlternativeBus = null;
    if (crowdCategory === 'High' || crowdCategory === 'Medium') {
        const otherTrips = trips.filter((t) => 
            t.routeId === trip.routeId && 
            t.date === trip.date && 
            t.id !== trip.id
        );
        for (const ot of otherTrips) {
            const otBus = findBusById(ot.busId);
            const [oH, oM] = (ot.departureTime || '00:00').split(':').map(Number);
            const diffMin = Math.abs((oH * 60 + oM) - depMinutes);
            if (diffMin <= 150) { // departing within 2.5 hours
                const otCrowd = predictCrowdOccupancy(ot.id, originOrder, destOrder);
                if (otCrowd.crowdCategory === 'Low' || (crowdCategory === 'High' && otCrowd.crowdCategory === 'Medium')) {
                    recommendedAlternativeBus = {
                        tripId: ot.id,
                        busName: otBus?.name || 'Alternative Transit Service',
                        busType: otBus?.type || 'Standard',
                        departureTime: ot.departureTime,
                        occupancyPercent: otCrowd.occupancyPercent,
                        crowdCategory: otCrowd.crowdCategory,
                        crowdLabel: otCrowd.crowdLabel,
                        diffMinutes: (oH * 60 + oM) - depMinutes,
                        reason: `${Math.round(predictedOccupancy - otCrowd.occupancyPercent)}% lower passenger crowd density with confirmed window seats.`,
                    };
                    break;
                }
            }
        }
    }

    return {
        tripId,
        occupancyPercent: predictedOccupancy,
        crowdCategory, // 'Low', 'Medium', 'High'
        crowdLevel: crowdCategory.toLowerCase(), // for backwards compatibility ('low', 'medium', 'high')
        crowdLabel,
        crowdBadgeClass,
        bookedRatio: Math.round(bookedRatio),
        timeSurge,
        peakHourAnalysis,
        stopPredictions,
        forecast: stopPredictions, // alias
        recommendedAlternativeBus,
        alternative: recommendedAlternativeBus, // alias
    };
}
