// ──────────────────────────────────────────────
// SAFAR — Auth Routes
// POST /api/auth/register
// POST /api/auth/login
// GET  /api/auth/me
// ──────────────────────────────────────────────
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';
import { users, findUserByEmail, findUserById } from '../models/store.js';
import { authenticate, generateToken } from '../middleware/auth.js';
const router = Router();
// ── Register ─────────────────────────────────
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, phone, role } = req.body;
        if (!name || !email || !password) {
            res.status(400).json({ error: 'Name, email and password are required.' });
            return;
        }
        if (findUserByEmail(email)) {
            res.status(409).json({ error: 'Email already registered.' });
            return;
        }
        const allowedRoles = ['passenger', 'operator'];
        const userRole = allowedRoles.includes(role) ? role : 'passenger';
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = {
            id: uuid(),
            name,
            email,
            password: hashedPassword,
            role: userRole,
            phone: phone || '',
            createdAt: new Date(),
        };
        users.push(user);
        const token = generateToken({ id: user.id, email: user.email, role: user.role });
        res.status(201).json({
            message: 'Registration successful.',
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone },
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Registration failed.' });
    }
});
// ── Login ────────────────────────────────────
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({ error: 'Email and password are required.' });
            return;
        }
        const user = findUserByEmail(email);
        if (!user) {
            res.status(401).json({ error: 'Invalid credentials.' });
            return;
        }
        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            res.status(401).json({ error: 'Invalid credentials.' });
            return;
        }
        const token = generateToken({ id: user.id, email: user.email, role: user.role });
        res.json({
            message: 'Login successful.',
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone },
        });
    }
    catch (err) {
        res.status(500).json({ error: 'Login failed.' });
    }
});
// ── Me (current user) ───────────────────────
router.get('/me', authenticate, (req, res) => {
    const user = findUserById(req.user.id);
    if (!user) {
        res.status(404).json({ error: 'User not found.' });
        return;
    }
    res.json({
        user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone, createdAt: user.createdAt },
    });
});
export default router;
