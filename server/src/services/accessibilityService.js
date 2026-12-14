// ──────────────────────────────────────────────
// SAFAR — Accessibility-Aware Journey Planner Service
// Evaluates Wheelchair Access, Walking Distance, Accessible Stops, & Transfers
// ──────────────────────────────────────────────
import { findBusById, findTripById, findStopById, stops } from '../models/store.js';

/**
 * Returns accessibility profile for a stop
 */
export function getStopAccessibility(stopId) {
    const stop = findStopById(stopId);
    if (!stop) {
        return {
            wheelchairRamp: true,
            elevators: false,
            tactilePaving: false,
            stepFreePlatform: true,
            avgWalkingDistanceMeters: 120,
            accessibleRestrooms: true,
            gateAssistanceBooth: false,
        };
    }

    const name = (stop.name + ' ' + stop.city).toLowerCase();
    const isMajorISBT = name.includes('isbt') || name.includes('kashmere') || name.includes('chandigarh') || name.includes('ambala') || name.includes('shimla');

    if (isMajorISBT) {
        return {
            wheelchairRamp: true,
            elevators: true,
            tactilePaving: true,
            stepFreePlatform: true,
            avgWalkingDistanceMeters: 75,
            accessibleRestrooms: true,
            gateAssistanceBooth: true,
            stationName: stop.name,
            platformRampGradient: '1:12 (Compliant)',
        };
    }

    return {
        wheelchairRamp: true,
        elevators: false,
        tactilePaving: true,
        stepFreePlatform: true,
        avgWalkingDistanceMeters: 130,
        accessibleRestrooms: false,
        gateAssistanceBooth: false,
        stationName: stop.name,
        platformRampGradient: '1:10 (Curbside Ramp)',
    };
}

/**
 * Returns accessibility profile for a bus
 */
export function getBusAccessibility(busId) {
    const bus = findBusById(busId);
    if (!bus) {
        return {
            wheelchairAccessible: false,
            lowFloorRamp: false,
            prioritySeats: 2,
            audioVisualDisplay: false,
            wheelchairSpaces: 0,
            assistanceAvailable: true,
        };
    }

    const type = (bus.type || '').toLowerCase();
    const name = (bus.name || '').toLowerCase();
    const isPremium = type.includes('volvo') || name.includes('saarthi') || type.includes('hvac') || type.includes('semi-sleeper');

    if (isPremium) {
        return {
            wheelchairAccessible: true,
            lowFloorRamp: true,
            prioritySeats: 4,
            audioVisualDisplay: true,
            wheelchairSpaces: 2,
            assistanceAvailable: true,
            boardingType: 'Low-Floor Hydraulic Ramp Boarding',
            announcementType: 'Bilingual Audio-Visual Next-Stop Announcer',
        };
    }

    return {
        wheelchairAccessible: false,
        lowFloorRamp: false,
        prioritySeats: 2, // front row reserved for elderly & persons with disability
        audioVisualDisplay: false,
        wheelchairSpaces: 0,
        assistanceAvailable: true,
        boardingType: 'Assisted High-Step Boarding (Conductor Supported)',
        announcementType: 'Manual Conductor Deboarding Call',
    };
}

/**
 * Comprehensive Accessibility Assessment for a Trip Segment
 */
export function evaluateTripAccessibility(tripId, originStopId, destStopId) {
    const trip = findTripById(tripId);
    const busAccess = trip ? getBusAccessibility(trip.busId) : getBusAccessibility('b1');
    const originStopAccess = getStopAccessibility(originStopId);
    const destStopAccess = getStopAccessibility(destStopId);

    let score = 0;
    const highlights = [];

    // 1. Bus accessibility (up to 40 pts)
    if (busAccess.lowFloorRamp && busAccess.wheelchairAccessible) {
        score += 40;
        highlights.push('♿ Low-floor hydraulic wheelchair ramp onboard with 2 secured wheelchair bays');
    } else {
        score += 15;
        highlights.push('Assisted boarding with priority row seating reserved');
    }

    // 2. Station accessibility (up to 35 pts)
    if (originStopAccess.stepFreePlatform && destStopAccess.stepFreePlatform) {
        score += 20;
        highlights.push('🛗 100% Step-free platform connectivity from concourse to bus bay');
    }
    if (originStopAccess.elevators && destStopAccess.elevators) {
        score += 10;
        highlights.push('Elevators & tactile guide paving operational at terminal');
    } else {
        score += 5;
    }

    // 3. Audio-visual assistance (10 pts)
    if (busAccess.audioVisualDisplay) {
        score += 10;
        highlights.push('🔊 Bilingual visual LED stop displays & automated chime announcements');
    }

    // 4. Walking distance (up to 15 pts)
    const totalWalkMeters = (originStopAccess.avgWalkingDistanceMeters || 100) + (destStopAccess.avgWalkingDistanceMeters || 100);
    if (totalWalkMeters <= 180) {
        score += 15;
        highlights.push(`🚶 Short walking corridor (${totalWalkMeters}m total from entrance to seat)`);
    } else if (totalWalkMeters <= 260) {
        score += 10;
    } else {
        score += 5;
    }

    score = Math.min(100, Math.max(30, score));

    let tier = 'Standard Access';
    let badgeClass = 'bg-stone-100 text-stone-800 border-stone-200';
    if (score >= 88) {
        tier = 'Gold Accessible (100% Wheelchair & Step-Free Compliant)';
        badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-300';
    } else if (score >= 60) {
        tier = 'Silver Accessible (Priority Seating & Assisted Boarding)';
        badgeClass = 'bg-blue-100 text-blue-800 border-blue-300';
    }

    return {
        score,
        tier,
        badgeClass,
        wheelchairAccessible: busAccess.wheelchairAccessible,
        lowFloorRamp: busAccess.lowFloorRamp,
        walkingDistanceMeters: totalWalkMeters,
        originWalkingDistance: originStopAccess.avgWalkingDistanceMeters,
        destWalkingDistance: destStopAccess.avgWalkingDistanceMeters,
        stepFree: originStopAccess.stepFreePlatform && destStopAccess.stepFreePlatform,
        transfers: 0, // Direct intercity corridor
        busAccess,
        originStopAccess,
        destStopAccess,
        highlights,
    };
}
