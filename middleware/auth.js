const jwt  = require('jsonwebtoken');
const User = require('../models/User');

// ─── Protect: verify JWT and attach user to req ───────────────────────────────
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ error: 'Not authorised — no token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Attach user without password
    req.user = await User.findById(decoded.id);
    if (!req.user) {
      return res.status(401).json({ error: 'User belonging to this token no longer exists' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Not authorised — invalid or expired token' });
  }
};

// ─── Admin-only guard (must come after protect) ───────────────────────────────
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ error: 'Access denied — admins only' });
};

module.exports = { protect, adminOnly };
