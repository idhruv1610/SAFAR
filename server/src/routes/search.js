// ──────────────────────────────────────────────
// SAFAR — Search Routes
// GET /api/search?origin=X&destination=Y&date=Z
// ──────────────────────────────────────────────
import { Router } from 'express';
import { searchTrips } from '../services/searchService.js';
const router = Router();
router.get('/', (req, res) => {
    const { origin, destination, date } = req.query;
    if (!origin || !destination || !date) {
        res.status(400).json({ error: 'origin, destination, and date query params are required.' });
        return;
    }
    const results = searchTrips(origin, destination, date);
    // Shape response
    const trips = results.map((r) => ({
        tripId: r.trip.id,
        routeName: r.route.name,
        busName: r.bus.name,
        busType: r.bus.type,
        amenities: r.bus.amenities,
        origin: { stop: r.originStop, order: r.originOrder, departure: r.originDeparture },
        destination: { stop: r.destStop, order: r.destOrder, arrival: r.destArrival },
        date: r.trip.date,
        fare: r.fare,
        totalSeats: r.bus.totalSeats,
        status: r.trip.status,
        isDeparted: r.isDeparted,
        crowd: r.crowd,
        accessibility: r.accessibility,
    }));
    res.json({
        origin: origin,
        destination: destination,
        date: date,
        count: trips.length,
        trips,
    });
});
export default router;
