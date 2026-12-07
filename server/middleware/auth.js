// middleware/auth.js — JWT authentication and role-based access middleware

const jwt = require('jsonwebtoken');

/**
 * protect — Verifies the Bearer JWT in the Authorization header.
 * On success, attaches `req.user = { id, role }` and calls next().
 * On failure, responds with 401 Unauthorized.
 */
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Expect header in the form: "Bearer <token>"
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided. Authorization denied.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Attach minimal user info to the request object
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token is invalid or expired.' });
  }
};

/**
 * adminOnly — Must be used AFTER the `protect` middleware.
 * Checks that the authenticated user has the 'admin' role.
 * Returns 403 Forbidden if not.
 */
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admins only.' });
  }
  next();
};

module.exports = { protect, adminOnly };
