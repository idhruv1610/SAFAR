// ──────────────────────────────────────────────
// SAFAR — Booking Routes
// POST /api/bookings
// GET  /api/bookings
// GET  /api/bookings/:id
// POST /api/bookings/:id/cancel
// POST /api/bookings/:id/payment
// ──────────────────────────────────────────────
import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { bookings, payments, findBookingById, findTripById, findRouteById, findBusById, stops } from '../models/store.js';
import { createBooking, processPayment, cancelBooking, } from '../services/bookingService.js';
const router = Router();
// ── Create booking ───────────────────────────
router.post('/', authenticate, (req, res) => {
    const { tripId, originStopId, destStopId, seatIds } = req.body;
    if (!tripId || !originStopId || !destStopId || !seatIds || !Array.isArray(seatIds) || seatIds.length === 0) {
        res.status(400).json({ error: 'tripId, originStopId, destStopId, and seatIds[] are required.' });
        return;
    }
    const result = createBooking({
        passengerId: req.user.id,
        tripId,
        originStopId,
        destStopId,
        seatIds,
    });
    if (result.error) {
        res.status(400).json({ error: result.error });
        return;
    }
    res.status(201).json({
        message: 'Booking created. Complete payment within 10 minutes.',
        booking: result.booking,
    });
});
// ── List user's bookings ─────────────────────
const listUserBookings = (req, res) => {
    const userBookings = bookings
        .filter((b) => b.passengerId === req.user.id)
        .map((b) => {
        const trip = findTripById(b.tripId);
        const route = trip ? findRouteById(trip.routeId) : undefined;
        const bus = trip ? findBusById(trip.busId) : undefined;
        const oStop = stops.find((s) => s.id === b.originStopId);
        const dStop = stops.find((s) => s.id === b.destStopId);
        return {
            ...b,
            trip: trip ? { id: trip.id, date: trip.date, departureTime: trip.departureTime, status: trip.status } : null,
            routeName: route?.name || null,
            busName: bus?.name || null,
            originStop: oStop,
            destStop: dStop,
            originStopName: oStop?.name || `Stop #${b.originOrder}`,
            destStopName: dStop?.name || `Stop #${b.destOrder}`,
        };
    });
    res.json({ bookings: userBookings, data: userBookings });
};
router.get('/', authenticate, listUserBookings);
router.get('/my', authenticate, listUserBookings);
// ── Get single booking ───────────────────────
router.get('/:id', authenticate, (req, res) => {
    const booking = findBookingById(req.params.id);
    if (!booking) {
        res.status(404).json({ error: 'Booking not found.' });
        return;
    }
    // Allow own bookings or admin
    if (booking.passengerId !== req.user.id && req.user.role !== 'admin') {
        res.status(403).json({ error: 'Access denied.' });
        return;
    }
    const trip = findTripById(booking.tripId);
    const route = trip ? findRouteById(trip.routeId) : undefined;
    const bus = trip ? findBusById(trip.busId) : undefined;
    // Get payment info
    const bookingPayments = payments.filter((p) => p.bookingId === booking.id);
    res.json({
        booking: {
            ...booking,
            trip: trip || null,
            routeName: route?.name || null,
            busName: bus?.name || null,
            originStop: stops.find((s) => s.id === booking.originStopId),
            destStop: stops.find((s) => s.id === booking.destStopId),
            payments: bookingPayments,
        },
    });
});
// ── Process payment ──────────────────────────
const handlePayment = (req, res) => {
    const { method, idempotencyKey } = req.body;
    const key = idempotencyKey || `idem_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const result = processPayment(req.params.id, req.user.id, method || 'upi', key);
    if (result.error) {
        res.status(400).json({ error: result.error });
        return;
    }
    res.json({
        message: 'Payment successful. Booking confirmed!',
        payment: result.payment,
        booking: result.booking,
        data: result.booking,
    });
};
router.post('/:id/payment', authenticate, handlePayment);
router.post('/:id/pay', authenticate, handlePayment);

// ── Cancel booking ───────────────────────────
const handleCancel = (req, res) => {
    const result = cancelBooking(req.params.id, req.user.id);
    if (result.error) {
        res.status(400).json({ error: result.error });
        return;
    }
    res.json({
        message: 'Booking cancelled.',
        booking: result.booking,
        data: result.booking,
        refundAmount: result.refundAmount,
    });
};
router.post('/:id/cancel', authenticate, handleCancel);
router.put('/:id/cancel', authenticate, handleCancel);
export default router;
