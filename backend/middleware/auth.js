const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication token required.' });
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' });
  }
}

async function authenticateActiveUser(req, res, next) {
  authenticate(req, res, async () => {
    try {
      const [rows] = await pool.query(
        'SELECT user_id, email, role, is_active FROM users WHERE user_id = ?',
        [req.user.user_id]
      );
      if (!rows.length || !rows[0].is_active) {
        return res.status(403).json({ success: false, message: 'Account is inactive or not found.' });
      }
      req.user = { ...req.user, role: rows[0].role, email: rows[0].email };
      return next();
    } catch (err) {
      return next(err);
    }
  });
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions for this resource.'
      });
    }
    return next();
  };
}

module.exports = {
  authenticate: authenticateActiveUser,
  authorize
};
