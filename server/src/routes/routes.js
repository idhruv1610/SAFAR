// ──────────────────────────────────────────────
// SAFAR — Route Management Routes (CRUD)
// GET    /api/routes
// GET    /api/routes/:id
// POST   /api/routes          (admin/operator)
// PUT    /api/routes/:id      (admin/operator)
// DELETE /api/routes/:id      (admin)
// ──────────────────────────────────────────────
import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import { routes, findRouteById, stops } from '../models/store.js';
import { authenticate, authorize } from '../middleware/auth.js';
const router = Router();
// ── List all routes ──────────────────────────
router.get('/', (_req, res) => {
    // Enrich with stop details
    const enriched = routes.map((r) => ({
        ...r,
        stops: r.stops.map((rs) => ({
            ...rs,
            stop: stops.find((s) => s.id === rs.stopId),
        })),
    }));
    res.json({ routes: enriched });
});
// ── Get single route ─────────────────────────
router.get('/:id', (req, res) => {
    const route = findRouteById(req.params.id);
    if (!route) {
        res.status(404).json({ error: 'Route not found.' });
        return;
    }
    const enriched = {
        ...route,
        stops: route.stops.map((rs) => ({
            ...rs,
            stop: stops.find((s) => s.id === rs.stopId),
        })),
    };
    res.json({ route: enriched });
});
// ── Create route ─────────────────────────────
router.post('/', authenticate, authorize('admin', 'operator'), (req, res) => {
    const { name, stops: routeStops } = req.body;
    if (!name || !routeStops || !Array.isArray(routeStops) || routeStops.length < 2) {
        res.status(400).json({ error: 'Name and at least 2 stops are required.' });
        return;
    }
    const route = {
        id: uuid(),
        name,
        stops: routeStops.map((rs, idx) => ({
            stopId: rs.stopId,
            order: rs.order || idx + 1,
            boardingAllowed: rs.boardingAllowed ?? true,
            dropOffAllowed: rs.dropOffAllowed ?? true,
        })),
    };
    routes.push(route);
    res.status(201).json({ message: 'Route created.', route });
});
// ── Update route ─────────────────────────────
router.put('/:id', authenticate, authorize('admin', 'operator'), (req, res) => {
    const idx = routes.findIndex((r) => r.id === req.params.id);
    if (idx === -1) {
        res.status(404).json({ error: 'Route not found.' });
        return;
    }
    const { name, stops: routeStops } = req.body;
    if (name)
        routes[idx].name = name;
    if (routeStops && Array.isArray(routeStops)) {
        routes[idx].stops = routeStops.map((rs, i) => ({
            stopId: rs.stopId,
            order: rs.order || i + 1,
            boardingAllowed: rs.boardingAllowed ?? true,
            dropOffAllowed: rs.dropOffAllowed ?? true,
        }));
    }
    res.json({ message: 'Route updated.', route: routes[idx] });
});
// ── Delete route ─────────────────────────────
router.delete('/:id', authenticate, authorize('admin'), (req, res) => {
    const idx = routes.findIndex((r) => r.id === req.params.id);
    if (idx === -1) {
        res.status(404).json({ error: 'Route not found.' });
        return;
    }
    routes.splice(idx, 1);
    res.json({ message: 'Route deleted.' });
});
export default router;
