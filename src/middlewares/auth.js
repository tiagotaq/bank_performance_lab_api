const jwt = require('jsonwebtoken');
const { db } = require('../store/database');
const secret = process.env.JWT_SECRET || 'bank-performance-lab-local-secret';
function authenticate(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ error: 'Authentication token is required' });
  try { const payload = jwt.verify(token, secret); const user = db.users.find((item) => item.id === payload.sub); if (!user) return res.status(401).json({ error: 'User no longer exists' }); req.user = user; return next(); } catch { return res.status(401).json({ error: 'Invalid or expired token' }); }
}
module.exports = { authenticate, secret };
