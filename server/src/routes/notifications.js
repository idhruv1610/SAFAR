// ──────────────────────────────────────────────
// SAFAR — Notification Routes
// GET /api/notifications
// PUT /api/notifications/:id/read
// PUT /api/notifications/read-all
// ──────────────────────────────────────────────
import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { notifications } from '../models/store.js';
const router = Router();
// ── Get user's notifications ─────────────────
router.get('/', authenticate, (req, res) => {
    const userNotifs = notifications
        .filter((n) => n.userId === req.user.id)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const unreadCount = userNotifs.filter((n) => !n.read).length;
    res.json({ unreadCount, notifications: userNotifs });
});
// ── Mark one as read ─────────────────────────
router.put('/:id/read', authenticate, (req, res) => {
    const notif = notifications.find((n) => n.id === req.params.id && n.userId === req.user.id);
    if (!notif) {
        res.status(404).json({ error: 'Notification not found.' });
        return;
    }
    notif.read = true;
    res.json({ message: 'Marked as read.', notification: notif });
});
// ── Mark all as read ─────────────────────────
router.put('/read-all', authenticate, (req, res) => {
    let count = 0;
    for (const n of notifications) {
        if (n.userId === req.user.id && !n.read) {
            n.read = true;
            count++;
        }
    }
    res.json({ message: `${count} notification(s) marked as read.` });
});
export default router;
