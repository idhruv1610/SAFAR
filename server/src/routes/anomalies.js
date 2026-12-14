// ──────────────────────────────────────────────
// SAFAR — Anomaly & Safety Sentinel Routes
// GET  /api/anomalies
// POST /api/anomalies/:id/resolve
// ──────────────────────────────────────────────
import { Router } from 'express';
import { getAllAnomalies, resolveAnomaly } from '../services/anomalyService.js';

const router = Router();

router.get('/', (_req, res) => {
    const list = getAllAnomalies();
    res.json({
        total: list.length,
        active: list.filter(a => a.status === 'active').length,
        anomalies: list,
    });
});

router.post('/:id/resolve', (req, res) => {
    const { actionTaken } = req.body || {};
    const result = resolveAnomaly(req.params.id, actionTaken);
    if (result.error) {
        res.status(404).json({ error: result.error });
        return;
    }
    res.json(result);
});

export default router;
