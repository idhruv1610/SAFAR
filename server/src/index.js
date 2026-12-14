// ──────────────────────────────────────────────
// SAFAR — Express Application Entry Point
// ──────────────────────────────────────────────
import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
// Route imports
import authRoutes from './routes/auth.js';
import stopRoutes from './routes/stops.js';
import routeRoutes from './routes/routes.js';
import tripRoutes from './routes/trips.js';
import searchRoutes from './routes/search.js';
import bookingRoutes from './routes/bookings.js';
import trackingRoutes from './routes/tracking.js';
import notificationRoutes from './routes/notifications.js';
import adminRoutes from './routes/admin.js';
import anomalyRoutes from './routes/anomalies.js';
import accessibilityRoutes from './routes/accessibility.js';
import operatorRoutes from './routes/operator.js';
// ── App setup ────────────────────────────────
const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] },
});
const PORT = process.env.PORT || 5000;
// ── Middleware ────────────────────────────────
app.use(cors());
app.use(express.json());
// ── Health check ─────────────────────────────
app.get('/api/health', (_req, res) => {
    res.json({
        status: 'ok',
        service: 'SAFAR API',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
    });
});
// ── Mount routes ─────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/stops', stopRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/tracking', trackingRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/anomalies', anomalyRoutes);
app.use('/api/accessibility', accessibilityRoutes);
app.use('/api/operator', operatorRoutes);
// ── Socket.IO ────────────────────────────────
io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);
    // Join a trip room for real-time tracking updates
    socket.on('join-trip', (tripId) => {
        socket.join(`trip:${tripId}`);
        console.log(`[Socket.IO] ${socket.id} joined trip:${tripId}`);
    });
    socket.on('leave-trip', (tripId) => {
        socket.leave(`trip:${tripId}`);
        console.log(`[Socket.IO] ${socket.id} left trip:${tripId}`);
    });
    // Receive location update from contributor and broadcast
    socket.on('location-update', (data) => {
        io.to(`trip:${data.tripId}`).emit('location-broadcast', data);
    });
    socket.on('disconnect', () => {
        console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
});
// Make io accessible to routes if needed
app.set('io', io);
// ── 404 handler ──────────────────────────────
app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found.' });
});
// ── Global error handler ─────────────────────
app.use((err, _req, res, _next) => {
    console.error('[Error]', err.message);
    res.status(500).json({ error: 'Internal server error.' });
});
// ── Start server ─────────────────────────────
server.listen(PORT, () => {
    console.log(`
  ╔══════════════════════════════════════════╗
  ║         🚌  SAFAR API Server  🚌         ║
  ║──────────────────────────────────────────║
  ║  Port:    ${String(PORT).padEnd(30)}║
  ║  Mode:    ${(process.env.NODE_ENV || 'development').padEnd(30)}║
  ║  Health:  http://localhost:${PORT}/api/health  ║
  ╚══════════════════════════════════════════╝
  `);
    console.log('  Seed data loaded:');
    console.log('    • 6 users (admin, 2 operators, 3 passengers)');
    console.log('    • 10 stops across North India');
    console.log('    • 4 routes');
    console.log('    • 4 buses');
    console.log('    • 12 trips (today + next 3 days)');
    console.log('    • Fares for all route segments');
    console.log('');
    console.log('  Default login: admin@safar.in / password123');
    console.log('');
});
export { app, server, io };
