// ──────────────────────────────────────────────
// SAFAR — Tracking Routes
// POST /api/tracking/start
// POST /api/tracking/update
// POST /api/tracking/stop
// GET  /api/tracking/:tripId
// ──────────────────────────────────────────────
import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { startTracking, stopTracking, updateLocation, getTripTracking, } from '../services/trackingService.js';
const router = Router();
// ── Optional Auth helper for simulation & live tracking demo ──
const optionalAuth = (req, res, next) => {
    if (req.headers.authorization) {
        return authenticate(req, res, next);
    }
    // Fallback to demo passenger if not signed in so tracking simulation works smoothly
    req.user = { id: 'u4', name: 'Demo Contributor', role: 'passenger' };
    next();
};

// ── Start sharing location ───────────────────
router.post('/start', optionalAuth, (req, res) => {
    const { tripId } = req.body;
    if (!tripId) {
        res.status(400).json({ error: 'tripId is required.' });
        return;
    }
    const result = startTracking(tripId, req.user.id);
    if (result.error) {
        res.status(400).json({ error: result.error });
        return;
    }
    res.json({ message: 'Tracking started.', session: result.session });
});

// ── Update location ──────────────────────────
router.post('/update', optionalAuth, (req, res) => {
    const { tripId, lat, lng, accuracy, speed, timestamp } = req.body;
    if (!tripId || lat == null || lng == null) {
        res.status(400).json({ error: 'tripId, lat, and lng are required.' });
        return;
    }
    const result = updateLocation(tripId, req.user.id, lat, lng, accuracy || 10, speed || 0, timestamp ? new Date(timestamp) : new Date());
    if (result.error) {
        res.status(400).json({ error: result.error });
        return;
    }
    res.json({
        message: result.report?.isValid ? 'Location updated.' : 'Location received but flagged as invalid.',
        report: result.report,
    });
});

// ── Stop sharing location ────────────────────
router.post('/stop', optionalAuth, (req, res) => {
    const { tripId } = req.body;
    if (!tripId) {
        res.status(400).json({ error: 'tripId is required.' });
        return;
    }
    const result = stopTracking(tripId, req.user.id);
    if (result.error) {
        res.status(400).json({ error: result.error });
        return;
    }
    res.json({ message: 'Tracking stopped.', session: result.session });
});
// ── Get live tracking for a trip ─────────────
router.get('/:tripId', (req, res) => {
    const tracking = getTripTracking(req.params.tripId);
    res.json({ tracking });
});
export default router;
