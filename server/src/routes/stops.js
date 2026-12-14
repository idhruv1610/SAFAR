// ──────────────────────────────────────────────
// SAFAR — Stop Routes
// GET /api/stops
// ──────────────────────────────────────────────
import { Router } from 'express';
import { stops } from '../models/store.js';
const router = Router();
// ── List all stops ───────────────────────────
router.get('/', (_req, res) => {
    res.json({ stops });
});
export default router;
