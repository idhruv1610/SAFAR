// ──────────────────────────────────────────────
// SAFAR — Booking & Seat Inventory Service
// Segment-based availability: seat is available for
// interval [i,j) only if NO existing hold/booking
// overlaps that interval.
// ──────────────────────────────────────────────
import { v4 as uuid } from 'uuid';
import { bookings, seatHolds, payments, notifications, findTripById, findBusById, findRouteById, findFare, findSeatsByBus, findBookingById, calculateSegmentFare } from '../models/store.js';
const HOLD_DURATION_MS = 10 * 60 * 1000; // 10-minute hold
// ──────────────────────────────────────────────
// Purge expired holds
// ──────────────────────────────────────────────
export function purgeExpiredHolds() {
    const now = new Date();
    // Remove expired holds
    for (let i = seatHolds.length - 1; i >= 0; i--) {
        if (seatHolds[i].expiresAt < now) {
            seatHolds.splice(i, 1);
        }
    }
    // Expire bookings that were held but never paid
    for (const booking of bookings) {
        if (booking.status === 'held') {
            const holdExists = seatHolds.some((h) => h.userId === booking.passengerId && h.tripId === booking.tripId);
            if (!holdExists) {
                booking.status = 'expired';
            }
        }
    }
}
// ──────────────────────────────────────────────
// Check if a seat is available for segment [segStart, segEnd)
// ──────────────────────────────────────────────
function isSeatAvailable(tripId, seatId, segStart, segEnd) {
    // Check active holds
    for (const hold of seatHolds) {
        if (hold.tripId !== tripId || hold.seatId !== seatId)
            continue;
        if (hold.expiresAt < new Date())
            continue; // expired
        // Overlap check: [hold.segmentStart, hold.segmentEnd) ∩ [segStart, segEnd)
        if (hold.segmentStart < segEnd && hold.segmentEnd > segStart) {
            return false;
        }
    }
    // Check confirmed bookings
    for (const booking of bookings) {
        if (booking.tripId !== tripId)
            continue;
        if (booking.status !== 'confirmed' && booking.status !== 'held')
            continue;
        // Check if this booking's interval overlaps
        if (booking.originOrder < segEnd && booking.destOrder > segStart) {
            // Check if this specific seat is in the booking (support both seats array and seatIds array)
            const hasSeat = booking.seats
                ? booking.seats.some((bs) => bs.seatId === seatId || bs.id === seatId)
                : Array.isArray(booking.seatIds) && booking.seatIds.includes(seatId);
            if (hasSeat) {
                return false;
            }
        }
    }
    return true;
}
// ──────────────────────────────────────────────
// Get available seats for a trip segment
// ──────────────────────────────────────────────
export function getAvailableSeats(tripId, originOrder, destOrder) {
    purgeExpiredHolds();
    const trip = findTripById(tripId);
    if (!trip)
        return [];
    const allSeats = findSeatsByBus(trip.busId);
    return allSeats.map((seat) => ({
        seat,
        available: isSeatAvailable(tripId, seat.id, originOrder, destOrder),
    }));
}
export function createBooking(input) {
    purgeExpiredHolds();
    const trip = findTripById(input.tripId);
    if (!trip)
        return { error: 'Trip not found.' };
    const route = findRouteById(trip.routeId);
    if (!route)
        return { error: 'Route not found.' };
    // Resolve orders from route stops
    const originRS = route.stops.find((rs) => rs.stopId === input.originStopId);
    const destRS = route.stops.find((rs) => rs.stopId === input.destStopId);
    if (!originRS || !destRS)
        return { error: 'Origin or destination stop not found on this route.' };
    if (originRS.order >= destRS.order)
        return { error: 'Origin must come before destination.' };
    if (!originRS.boardingAllowed)
        return { error: 'Boarding not allowed at origin stop.' };
    if (!destRS.dropOffAllowed)
        return { error: 'Drop-off not allowed at destination stop.' };

    // Prevent booking departed buses
    const now = new Date();
    const todayLocal = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const nowHM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const originTime = trip.tripStopTimes.find((t) => t.stopId === input.originStopId);
    const depTime = originTime?.departureTime || trip.departureTime || '00:00';
    if (trip.date < todayLocal || (trip.date === todayLocal && depTime <= nowHM)) {
        return { error: 'Booking closed. This bus has already departed from the boarding point.' };
    }

    const bus = findBusById(trip.busId);
    if (!bus)
        return { error: 'Bus not found.' };
    const allSeats = findSeatsByBus(bus.id);
    // Validate all requested seats exist on the bus
    const requestedSeats = [];
    for (const seatId of input.seatIds) {
        const seat = allSeats.find((s) => s.id === seatId);
        if (!seat)
            return { error: `Seat ${seatId} not found on bus ${bus.name}.` };
        requestedSeats.push(seat);
    }
    // Check availability for all requested seats
    for (const seat of requestedSeats) {
        if (!isSeatAvailable(input.tripId, seat.id, originRS.order, destRS.order)) {
            return { error: `Seat ${seat.seatNumber} is not available for the requested segment.` };
        }
    }
    // Calculate segment fare differentiated by bus category
    const perSeatFare = calculateSegmentFare(route.id, originRS.order, destRS.order, bus.type);
    const bookingSeats = requestedSeats.map((s) => ({
        seatId: s.id,
        seatNumber: s.seatNumber,
        fare: perSeatFare,
    }));
    // Create seat holds
    const expiresAt = new Date(Date.now() + HOLD_DURATION_MS);
    for (const seat of requestedSeats) {
        seatHolds.push({
            id: uuid(),
            tripId: input.tripId,
            seatId: seat.id,
            segmentStart: originRS.order,
            segmentEnd: destRS.order,
            userId: input.passengerId,
            expiresAt,
        });
    }
    // Create booking
    const booking = {
        id: uuid(),
        passengerId: input.passengerId,
        tripId: input.tripId,
        originStopId: input.originStopId,
        destStopId: input.destStopId,
        originOrder: originRS.order,
        destOrder: destRS.order,
        seats: bookingSeats,
        status: 'held',
        totalFare: perSeatFare * requestedSeats.length,
        bookingRef: `SAF-${Date.now().toString(36).toUpperCase()}`,
        createdAt: new Date(),
    };
    bookings.push(booking);
    // Notification
    notifications.push({
        id: uuid(),
        userId: input.passengerId,
        type: 'general',
        title: 'Booking Created',
        message: `Your booking ${booking.bookingRef} has been created. Complete payment within 10 minutes.`,
        read: false,
        createdAt: new Date(),
    });
    return { booking };
}
// ──────────────────────────────────────────────
// Process payment (simulated)
// ──────────────────────────────────────────────
export function processPayment(bookingId, userId, method, idempotencyKey) {
    // Idempotency check
    const existingPayment = payments.find((p) => p.idempotencyKey === idempotencyKey);
    if (existingPayment) {
        const booking = findBookingById(existingPayment.bookingId);
        return { payment: existingPayment, booking: booking || undefined };
    }
    const booking = findBookingById(bookingId);
    if (!booking)
        return { error: 'Booking not found.' };
    if (booking.passengerId !== userId)
        return { error: 'You can only pay for your own bookings.' };
    if (booking.status === 'confirmed')
        return { error: 'Booking is already confirmed.' };
    if (booking.status === 'cancelled')
        return { error: 'Booking has been cancelled.' };
    if (booking.status === 'expired')
        return { error: 'Booking has expired. Please create a new one.' };
    // Simulate payment (always succeeds)
    const payment = {
        id: uuid(),
        bookingId,
        amount: booking.totalFare,
        status: 'completed',
        method,
        idempotencyKey,
        createdAt: new Date(),
    };
    payments.push(payment);
    // Confirm booking
    booking.status = 'confirmed';
    // Remove holds (they are now permanent via the booking)
    for (let i = seatHolds.length - 1; i >= 0; i--) {
        const hold = seatHolds[i];
        if (hold.tripId === booking.tripId && hold.userId === userId) {
            const isBookedSeat = booking.seats.some((bs) => bs.seatId === hold.seatId);
            if (isBookedSeat) {
                seatHolds.splice(i, 1);
            }
        }
    }
    // Notifications
    notifications.push({
        id: uuid(),
        userId,
        type: 'payment_success',
        title: 'Payment Successful',
        message: `Payment of ₹${booking.totalFare} received for booking ${booking.bookingRef}.`,
        read: false,
        createdAt: new Date(),
    });
    notifications.push({
        id: uuid(),
        userId,
        type: 'booking_confirmed',
        title: 'Booking Confirmed',
        message: `Your booking ${booking.bookingRef} is confirmed! Your e-ticket is ready.`,
        read: false,
        createdAt: new Date(),
    });
    return { payment, booking };
}
// ──────────────────────────────────────────────
// Cancel booking with refund policy
// ──────────────────────────────────────────────
export function cancelBooking(bookingId, userId) {
    const booking = findBookingById(bookingId);
    if (!booking)
        return { error: 'Booking not found.' };
    if (booking.passengerId !== userId)
        return { error: 'You can only cancel your own bookings.' };
    if (booking.status === 'cancelled')
        return { error: 'Booking is already cancelled.' };
    if (booking.status === 'expired')
        return { error: 'Booking has already expired.' };
    const wasConfirmed = booking.status === 'confirmed';
    booking.status = 'cancelled';
    // Release seat holds if any
    for (let i = seatHolds.length - 1; i >= 0; i--) {
        const hold = seatHolds[i];
        if (hold.tripId === booking.tripId && hold.userId === userId) {
            const isBookedSeat = booking.seats.some((bs) => bs.seatId === hold.seatId);
            if (isBookedSeat) {
                seatHolds.splice(i, 1);
            }
        }
    }
    // Refund policy: 75% if confirmed, 0 if just held
    let refundAmount = 0;
    if (wasConfirmed) {
        refundAmount = Math.round(booking.totalFare * 0.75);
        // Create refund payment record
        payments.push({
            id: uuid(),
            bookingId,
            amount: -refundAmount,
            status: 'refunded',
            method: 'refund',
            idempotencyKey: `refund-${bookingId}`,
            createdAt: new Date(),
        });
    }
    notifications.push({
        id: uuid(),
        userId,
        type: 'booking_cancelled',
        title: 'Booking Cancelled',
        message: wasConfirmed
            ? `Booking ${booking.bookingRef} cancelled. Refund of ₹${refundAmount} will be processed.`
            : `Booking ${booking.bookingRef} cancelled. No payment was made.`,
        read: false,
        createdAt: new Date(),
    });
    return { booking, refundAmount };
}
