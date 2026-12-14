// ──────────────────────────────────────────────
// SAFAR — Admin Dashboard Routes
// GET /api/admin/users
// GET /api/admin/stats
// ──────────────────────────────────────────────
import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { users, stops, routes, trips, buses, bookings, payments, trackingSessions, notifications, } from '../models/store.js';
const router = Router();
// ── List all users ───────────────────────────
router.get('/users', authenticate, authorize('admin'), (_req, res) => {
    const safeUsers = users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        phone: u.phone,
        createdAt: u.createdAt,
    }));
    res.json({ users: safeUsers });
});
// ── Dashboard stats ──────────────────────────
router.get('/stats', authenticate, authorize('admin'), (_req, res) => {
    const totalRevenue = payments
        .filter((p) => p.status === 'completed')
        .reduce((sum, p) => sum + p.amount, 0);
    const totalRefunds = payments
        .filter((p) => p.status === 'refunded')
        .reduce((sum, p) => sum + Math.abs(p.amount), 0);
    const bookingsByStatus = {
        held: bookings.filter((b) => b.status === 'held').length,
        confirmed: bookings.filter((b) => b.status === 'confirmed').length,
        cancelled: bookings.filter((b) => b.status === 'cancelled').length,
        expired: bookings.filter((b) => b.status === 'expired').length,
    };
    const usersByRole = {
        passengers: users.filter((u) => u.role === 'passenger').length,
        operators: users.filter((u) => u.role === 'operator').length,
        admins: users.filter((u) => u.role === 'admin').length,
    };
    const activeSessions = trackingSessions.filter((s) => s.status === 'live' || s.status === 'stale').length;
    res.json({
        stats: {
            totalUsers: users.length,
            usersByRole,
            totalStops: stops.length,
            totalRoutes: routes.length,
            totalTrips: trips.length,
            totalBuses: buses.length,
            totalBookings: bookings.length,
            bookingsByStatus,
            totalRevenue,
            totalRefunds,
            netRevenue: totalRevenue - totalRefunds,
            activeTrackingSessions: activeSessions,
            totalNotifications: notifications.length,
        },
    });
});
export default router;
