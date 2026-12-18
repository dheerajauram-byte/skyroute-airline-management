const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { generateFrequentFlyerNo } = require('../utils/helpers');

function signToken(user) {
  return jwt.sign(
    { user_id: user.user_id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
}

async function register(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const {
      email,
      password,
      first_name,
      last_name,
      phone,
      date_of_birth,
      gender,
      passport_number,
      nationality,
      city,
      country
    } = req.body;

    const [existing] = await conn.query('SELECT user_id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await conn.beginTransaction();

    const [userResult] = await conn.query(
      'INSERT INTO users (email, password_hash, role, is_active) VALUES (?, ?, ?, TRUE)',
      [email, passwordHash, 'passenger']
    );
    const userId = userResult.insertId;

    const ffn = generateFrequentFlyerNo();
    const [paxResult] = await conn.query(
      `INSERT INTO passengers
       (user_id, first_name, last_name, phone, date_of_birth, gender, passport_number, nationality, city, country, frequent_flyer_no)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        first_name.trim(),
        last_name.trim(),
        phone.trim(),
        date_of_birth || null,
        gender || null,
        passport_number ? passport_number.trim() : null,
        nationality || 'Indian',
        city || null,
        country || 'India',
        ffn
      ]
    );

    await conn.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [
        userId,
        'Welcome to SkyRoute Airways',
        `Welcome aboard, ${first_name.trim()}! Your Frequent Flyer ID is ${ffn}. Use code SKYFIRST15 for 15% off your first booking.`,
        'promo'
      ]
    );

    await conn.commit();

    const user = { user_id: userId, email, role: 'passenger' };
    const token = signToken(user);

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      data: {
        token,
        user: {
          ...user,
          passenger_id: paxResult.insertId,
          first_name: first_name.trim(),
          last_name: last_name.trim(),
          frequent_flyer_no: ffn
        }
      }
    });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.query(
      `SELECT u.user_id, u.email, u.password_hash, u.role, u.is_active,
              p.passenger_id, p.first_name, p.last_name, p.phone, p.frequent_flyer_no
       FROM users u
       LEFT JOIN passengers p ON u.user_id = p.user_id
       WHERE u.email = ?`,
      [email]
    );

    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = rows[0];
    if (!user.is_active) {
      return res.status(403).json({ success: false, message: 'This account has been deactivated. Contact support.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    await pool.query('UPDATE users SET last_login_at = NOW() WHERE user_id = ?', [user.user_id]);

    const token = signToken(user);
    return res.json({
      success: true,
      message: 'Login successful.',
      data: {
        token,
        user: {
          user_id: user.user_id,
          email: user.email,
          role: user.role,
          passenger_id: user.passenger_id || null,
          first_name: user.first_name || (user.role === 'admin' ? 'System' : ''),
          last_name: user.last_name || (user.role === 'admin' ? 'Administrator' : ''),
          phone: user.phone || null,
          frequent_flyer_no: user.frequent_flyer_no || null
        }
      }
    });
  } catch (err) {
    return next(err);
  }
}

async function getMe(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT u.user_id, u.email, u.role, u.is_active, u.last_login_at, u.created_at,
              p.passenger_id, p.first_name, p.last_name, p.phone, p.date_of_birth,
              p.gender, p.passport_number, p.nationality, p.address, p.city, p.country, p.frequent_flyer_no
       FROM users u
       LEFT JOIN passengers p ON u.user_id = p.user_id
       WHERE u.user_id = ?`,
      [req.user.user_id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    return next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { current_password, new_password } = req.body;
    const [rows] = await pool.query('SELECT password_hash FROM users WHERE user_id = ?', [req.user.user_id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const match = await bcrypt.compare(current_password, rows[0].password_hash);
    if (!match) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    const newHash = await bcrypt.hash(new_password, 10);
    await pool.query('UPDATE users SET password_hash = ? WHERE user_id = ?', [newHash, req.user.user_id]);

    return res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    return next(err);
  }
}

async function logout(_req, res) {
  return res.json({ success: true, message: 'Logged out successfully.' });
}

module.exports = {
  register,
  login,
  getMe,
  changePassword,
  logout
};
