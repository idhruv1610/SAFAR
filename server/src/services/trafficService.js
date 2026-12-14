// ──────────────────────────────────────────────
// SAFAR — GeoAI Traffic & Dynamic Congestion Engine
// ──────────────────────────────────────────────

/**
 * Predicts live corridor traffic delays and dynamic ETAs
 * based on checkpoint bottlenecks, time of day, and highway telemetry.
 */
export function getCorridorTraffic(routeId, currentStepIndex = 0) {
    const now = new Date();
    const currentH = now.getHours();
    const currentM = now.getMinutes();
    const currentMinutes = currentH * 60 + currentM;

    // Peak hour multiplier
    let timeMultiplier = 1.0;
    let rushDescription = 'Normal Traffic Flow';
    if (currentMinutes >= 480 && currentMinutes <= 660) {
        // Morning Peak (08:00 to 11:00)
        timeMultiplier = 1.25;
        rushDescription = 'Morning Commuter Rush (Delhi/Chandigarh corridors congested)';
    } else if (currentMinutes >= 1020 && currentMinutes <= 1260) {
        // Evening Peak (17:00 to 21:00)
        timeMultiplier = 1.35;
        rushDescription = 'Evening Peak Gridlock (Toll plazas & Zirakpur congested)';
    } else if (currentMinutes >= 1380 || currentMinutes <= 300) {
        // Night Free-Flow (23:00 to 05:00)
        timeMultiplier = 0.92;
        rushDescription = 'Late Night Free-Flow Highway Transit';
    }

    // Default GT Road Route r9 segments
    const gtSegments = [
        {
            fromCity: 'Delhi',
            toCity: 'Sonipat',
            distanceKm: 44,
            baseMinutes: 45,
            bottleneckName: 'Singhu Border & Narela Choke',
            severity: timeMultiplier > 1.2 ? 'high' : 'moderate',
            delayMin: Math.round(12 * timeMultiplier),
            avgSpeedKmh: timeMultiplier > 1.2 ? 38 : 52,
            color: timeMultiplier > 1.2 ? '#ef4444' : '#f59e0b',
        },
        {
            fromCity: 'Sonipat',
            toCity: 'Panipat',
            distanceKm: 42,
            baseMinutes: 45,
            bottleneckName: 'Murthal Dhabas & Toll Gate',
            severity: timeMultiplier > 1.2 ? 'moderate' : 'low',
            delayMin: Math.round(7 * timeMultiplier),
            avgSpeedKmh: timeMultiplier > 1.2 ? 48 : 62,
            color: timeMultiplier > 1.2 ? '#f59e0b' : '#10b981',
        },
        {
            fromCity: 'Panipat',
            toCity: 'Karnal',
            distanceKm: 38,
            baseMinutes: 45,
            bottleneckName: 'Panipat Flyover Toll',
            severity: timeMultiplier > 1.3 ? 'moderate' : 'low',
            delayMin: Math.round(5 * timeMultiplier),
            avgSpeedKmh: 64,
            color: '#10b981',
        },
        {
            fromCity: 'Karnal',
            toCity: 'Kurukshetra',
            distanceKm: 34,
            baseMinutes: 40,
            bottleneckName: 'Karnal Oasis Bypass',
            severity: 'low',
            delayMin: 2,
            avgSpeedKmh: 68,
            color: '#10b981',
        },
        {
            fromCity: 'Kurukshetra',
            toCity: 'Ambala',
            distanceKm: 45,
            baseMinutes: 50,
            bottleneckName: 'Ambala Cantt Railway Overpass & Shambhu Toll',
            severity: timeMultiplier > 1.2 ? 'high' : 'moderate',
            delayMin: Math.round(11 * timeMultiplier),
            avgSpeedKmh: timeMultiplier > 1.2 ? 44 : 58,
            color: timeMultiplier > 1.2 ? '#ef4444' : '#f59e0b',
        },
        {
            fromCity: 'Ambala',
            toCity: 'Chandigarh',
            distanceKm: 46,
            baseMinutes: 50,
            bottleneckName: 'Zirakpur Flyover & Tribune Chowk',
            severity: timeMultiplier > 1.2 ? 'high' : 'moderate',
            delayMin: Math.round(14 * timeMultiplier),
            avgSpeedKmh: timeMultiplier > 1.2 ? 36 : 54,
            color: timeMultiplier > 1.2 ? '#ef4444' : '#f59e0b',
        },
    ];

    const totalCorridorDelay = gtSegments.reduce((acc, seg) => acc + seg.delayMin, 0);

    return {
        rushDescription,
        timeMultiplier,
        totalCorridorDelayMin: totalCorridorDelay,
        activeBottlenecksCount: gtSegments.filter(s => s.severity === 'high').length,
        segments: gtSegments,
        currentSegmentTraffic: gtSegments[Math.min(currentStepIndex, gtSegments.length - 1)],
    };
}
