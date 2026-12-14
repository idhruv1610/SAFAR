import jwt from 'jsonwebtoken';
const JWT_SECRET = process.env.JWT_SECRET || 'safar-jwt-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d';
export { JWT_SECRET, JWT_EXPIRES_IN };
/**
 * Generates a JWT token for a user.
 */
export function generateToken(payload) {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}
/**
 * Middleware: verifies Bearer token and attaches req.user
 */
export function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Authentication required. Provide a Bearer token.' });
        return;
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = { id: decoded.id, email: decoded.email, role: decoded.role };
        next();
    }
    catch {
        res.status(401).json({ error: 'Invalid or expired token.' });
    }
}
/**
 * Middleware factory: restricts access to specific roles.
 * Usage: authorize('admin', 'operator')
 */
export function authorize(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({ error: 'Authentication required.' });
            return;
        }
        if (!roles.includes(req.user.role)) {
            res.status(403).json({ error: `Access denied. Required role(s): ${roles.join(', ')}` });
            return;
        }
        next();
    };
}
