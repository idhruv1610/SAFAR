// ──────────────────────────────────────────────
// SAFAR — Trip Management Routes (CRUD)
// GET    /api/trips
// GET    /api/trips/:id
// GET    /api/trips/:id/seats
// POST   /api/trips            (admin/operator)
// PUT    /api/trips/:id         (admin/operator)
// DELETE /api/trips/:id         (admin)
// ──────────────────────────────────────────────
import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import { trips, findTripById, findRouteById, findBusById, stops, } from '../models/store.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getAvailableSeats } from '../services/bookingService.js';
const router = Router();
// ── List trips (optional filters: ?date=&routeId=) ──
router.get('/', (req, res) => {
    let result = [...trips];
    const { date, routeId } = req.query;
    if (date)
        result = result.filter((t) => t.date === date);
    if (routeId)
        result = result.filter((t) => t.routeId === routeId);
    const enriched = result.map((t) => ({
        ...t,
        route: findRouteById(t.routeId),
        bus: findBusById(t.busId),
    }));
    res.json({ trips: enriched });
});
// ── Get single trip ──────────────────────────
router.get('/:id', (req, res) => {
    const trip = findTripById(req.params.id);
    if (!trip) {
        res.status(404).json({ error: 'Trip not found.' });
        return;
    }
    const route = findRouteById(trip.routeId);
    const bus = findBusById(trip.busId);
    // Enrich stop times with stop details
    const enrichedStopTimes = trip.tripStopTimes.map((tst) => ({
        ...tst,
        stop: stops.find((s) => s.id === tst.stopId),
    }));
    res.json({
        trip: { ...trip, tripStopTimes: enrichedStopTimes, route, bus },
    });
});
// ── Get seat availability for trip segment ───
router.get('/:id/seats', (req, res) => {
    const trip = findTripById(req.params.id);
    if (!trip) {
        res.status(404).json({ error: 'Trip not found.' });
        return;
    }
    const { originOrder, destOrder, originStopId, destStopId } = req.query;
    let oOrder;
    let dOrder;
    // Accept either order numbers directly or stop IDs
    if (originOrder && destOrder) {
        oOrder = parseInt(originOrder, 10);
        dOrder = parseInt(destOrder, 10);
    }
    else if (originStopId && destStopId) {
        const route = findRouteById(trip.routeId);
        if (!route) {
            res.status(404).json({ error: 'Route not found.' });
            return;
        }
        const oStop = route.stops.find((rs) => rs.stopId === originStopId);
        const dStop = route.stops.find((rs) => rs.stopId === destStopId);
        if (!oStop || !dStop) {
            res.status(400).json({ error: 'Stops not found on this route.' });
            return;
        }
        oOrder = oStop.order;
        dOrder = dStop.order;
    }
    else {
        res.status(400).json({ error: 'Provide originOrder & destOrder, or originStopId & destStopId.' });
        return;
    }
    if (oOrder >= dOrder) {
        res.status(400).json({ error: 'Origin order must be less than destination order.' });
        return;
    }
    const seatList = getAvailableSeats(trip.id, oOrder, dOrder);
    const available = seatList.filter((s) => s.available);
    res.json({
        tripId: trip.id,
        originOrder: oOrder,
        destOrder: dOrder,
        totalSeats: seatList.length,
        availableCount: available.length,
        seats: seatList,
    });
});
// ── Create trip ──────────────────────────────
router.post('/', authenticate, authorize('admin', 'operator'), (req, res) => {
    const { routeId, busId, date, departureTime, tripStopTimes } = req.body;
    if (!routeId || !busId || !date || !departureTime) {
        res.status(400).json({ error: 'routeId, busId, date, and departureTime are required.' });
        return;
    }
    const route = findRouteById(routeId);
    if (!route) {
        res.status(404).json({ error: 'Route not found.' });
        return;
    }
    const bus = findBusById(busId);
    if (!bus) {
        res.status(404).json({ error: 'Bus not found.' });
        return;
    }
    const trip = {
        id: uuid(),
        routeId,
        busId,
        operatorId: req.user.id,
        date,
        departureTime,
        status: 'scheduled',
        tripStopTimes: tripStopTimes || route.stops.map((rs) => ({
            stopId: rs.stopId,
            order: rs.order,
            arrivalTime: departureTime,
            departureTime,
        })),
    };
    trips.push(trip);
    res.status(201).json({ message: 'Trip created.', trip });
});
// ── Update trip ──────────────────────────────
router.put('/:id', authenticate, authorize('admin', 'operator'), (req, res) => {
    const idx = trips.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
        res.status(404).json({ error: 'Trip not found.' });
        return;
    }
    const { date, departureTime, status, tripStopTimes } = req.body;
    if (date)
        trips[idx].date = date;
    if (departureTime)
        trips[idx].departureTime = departureTime;
    if (status)
        trips[idx].status = status;
    if (tripStopTimes)
        trips[idx].tripStopTimes = tripStopTimes;
    res.json({ message: 'Trip updated.', trip: trips[idx] });
});
// ── Delete trip ──────────────────────────────
router.delete('/:id', authenticate, authorize('admin'), (req, res) => {
    const idx = trips.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
        res.status(404).json({ error: 'Trip not found.' });
        return;
    }
    trips.splice(idx, 1);
    res.json({ message: 'Trip deleted.' });
});
export default router;
