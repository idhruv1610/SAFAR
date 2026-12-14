// ──────────────────────────────────────────────
// SAFAR — Accessibility Journey Planner Routes
// GET /api/accessibility/plan?origin=...&destination=...&date=...
// ──────────────────────────────────────────────
import { Router } from 'express';
import { searchTrips } from '../services/searchService.js';
import { evaluateTripAccessibility } from '../services/accessibilityService.js';

const router = Router();

router.get('/plan', (req, res) => {
    const { origin, destination, date, wheelchairOnly, maxWalkingDistance } = req.query;
    if (!origin || !destination || !date) {
        res.status(400).json({ error: 'origin, destination, and date query parameters are required.' });
        return;
    }

    const results = searchTrips(origin, destination, date);

    let accessibleTrips = results.map((r) => {
        const access = evaluateTripAccessibility(r.trip.id, r.originStop.id, r.destStop.id);
        return {
            tripId: r.trip.id,
            busName: r.bus.name,
            busType: r.bus.type,
            origin: { stop: r.originStop, order: r.originOrder, departure: r.originDeparture },
            destination: { stop: r.destStop, order: r.destOrder, arrival: r.destArrival },
            date: r.trip.date,
            fare: r.fare,
            isDeparted: r.isDeparted,
            crowd: r.crowd,
            accessibility: access,
        };
    });

    // Filter by wheelchair if requested
    if (wheelchairOnly === 'true') {
        accessibleTrips = accessibleTrips.filter((t) => t.accessibility.wheelchairAccessible);
    }

    // Filter by max walking distance if specified
    if (maxWalkingDistance) {
        const maxMeters = Number(maxWalkingDistance);
        if (!isNaN(maxMeters)) {
            accessibleTrips = accessibleTrips.filter((t) => t.accessibility.walkingDistanceMeters <= maxMeters);
        }
    }

    // Sort by accessibility score (highest first)
    accessibleTrips.sort((a, b) => b.accessibility.score - a.accessibility.score);

    res.json({
        origin,
        destination,
        date,
        count: accessibleTrips.length,
        accessibleTrips,
    });
});

export default router;
