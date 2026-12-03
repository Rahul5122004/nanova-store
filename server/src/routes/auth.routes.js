import express from 'express';
import bcrypt from 'bcryptjs';
import { query, getOne } from '../db/index.js';
import { signToken, authenticateAdmin } from '../middleware/auth.js';
import { config } from '../config/db.config.js';

const router = express.Router();

/**
 * Admin Login
 * POST /api/auth/login
 */
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username/email and password are required.'
      });
    }

    const admin = await getOne(
      'SELECT * FROM admins WHERE username = ? OR email = ?',
      [username, username]
    );

    if (!admin || !admin.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials or account is inactive.'
      });
    }

    const match = await bcrypt.compare(password, admin.password_hash);
    if (!match) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.'
      });
    }

    // Update last login
    await query('UPDATE admins SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [admin.id]);

    const token = signToken(admin);

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        full_name: admin.full_name,
        role: admin.role
      }
    });
  } catch (err) {
    console.error('[Auth Error]:', err);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
});

/**
 * Get Authenticated Admin Profile
 * GET /api/auth/me
 */
router.get('/me', authenticateAdmin, (req, res) => {
  res.json({
    success: true,
    admin: req.admin
  });
});

/**
 * Update Profile
 * PUT /api/auth/profile
 */
router.put('/profile', authenticateAdmin, async (req, res) => {
  try {
    const { full_name, email, username } = req.body;

    await query(
      'UPDATE admins SET full_name = ?, email = ?, username = ? WHERE id = ?',
      [full_name, email, username, req.admin.id]
    );

    const updated = await getOne('SELECT id, username, email, full_name, role FROM admins WHERE id = ?', [req.admin.id]);

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      admin: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Change Password
 * PUT /api/auth/change-password
 */
router.put('/change-password', authenticateAdmin, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    if (!new_password || new_password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.'
      });
    }

    const admin = await getOne('SELECT password_hash FROM admins WHERE id = ?', [req.admin.id]);
    const match = await bcrypt.compare(current_password, admin.password_hash);
    if (!match) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(new_password, salt);

    await query('UPDATE admins SET password_hash = ? WHERE id = ?', [newHash, req.admin.id]);

    res.json({
      success: true,
      message: 'Password changed successfully.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Initial Administrator Setup (If none exists)
 * POST /api/auth/setup
 */
router.post('/setup', async (req, res) => {
  try {
    const { setup_key, username, email, password, full_name } = req.body;

    if (setup_key !== config.adminSetupKey) {
      return res.status(403).json({
        success: false,
        message: 'Invalid administrative setup key.'
      });
    }

    const existingAdminCount = await getOne('SELECT COUNT(*) as count FROM admins');
    if (existingAdminCount && Number(existingAdminCount.count) > 0) {
      return res.status(400).json({
        success: false,
        message: 'Administrator account already exists. Please login normally.'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password || 'NanovaAdmin@2026', salt);

    const result = await query(
      `INSERT INTO admins (username, email, password_hash, full_name, role)
       VALUES (?, ?, ?, ?, 'SUPER_ADMIN')`,
      [username || 'admin', email || 'admin@nanova.com', hash, full_name || 'Nanova Business Owner']
    );

    res.json({
      success: true,
      message: 'Super administrator created successfully!',
      adminId: result.insertId
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Helper to fetch configured Brand Manager PIN (with official defaults)
 */
export async function getBrandPin(brandCode) {
  const key = brandCode === 'surprise_nanova' ? 'gifts_dashboard_pin' : 'tees_dashboard_pin';
  const defaultPin = brandCode === 'surprise_nanova' ? 'Naveen008' : 'Naveen007';
  try {
    const row = await getOne('SELECT setting_value FROM business_settings WHERE setting_key = ?', [key]);
    return row?.setting_value || defaultPin;
  } catch (_) {
    return defaultPin;
  }
}

/**
 * Verify Manager PIN for Dashboard or Clear Data
 * POST /api/auth/verify-pin
 */
router.post('/verify-pin', authenticateAdmin, async (req, res) => {
  try {
    const { brand, pin } = req.body;
    if (!pin || !String(pin).trim()) {
      return res.status(400).json({ success: false, message: 'Manager PIN / Password is required.' });
    }

    const inputPin = String(pin).trim();

    if (brand === 'any') {
      const teesPin = await getBrandPin('nanova_tees');
      const giftsPin = await getBrandPin('surprise_nanova');
      if (inputPin === teesPin || inputPin === giftsPin) {
        return res.json({ success: true, message: 'Manager PIN verified.' });
      }
      return res.status(401).json({ success: false, message: 'Incorrect Manager PIN.' });
    }

    const validPin = await getBrandPin(brand);
    if (inputPin !== validPin) {
      return res.status(401).json({
        success: false,
        message: `Incorrect PIN for ${brand === 'surprise_nanova' ? 'Gift Store' : 'T-Shirt Store'}.`
      });
    }

    res.json({ success: true, message: 'Manager PIN verified successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Update Manager PIN for T-Shirt or Gift Dashboard & Clear Data
 * PUT /api/auth/update-brand-pin
 */
router.put('/update-brand-pin', authenticateAdmin, async (req, res) => {
  try {
    const { brand, current_pin, new_pin } = req.body;
    if (!brand || !current_pin || !new_pin || String(new_pin).trim().length < 4) {
      return res.status(400).json({
        success: false,
        message: 'Store brand, current PIN, and new PIN (min 4 characters) are required.'
      });
    }

    const validPin = await getBrandPin(brand);
    if (String(current_pin).trim() !== validPin) {
      return res.status(401).json({
        success: false,
        message: 'Current store PIN is incorrect.'
      });
    }

    const key = brand === 'surprise_nanova' ? 'gifts_dashboard_pin' : 'tees_dashboard_pin';
    await query(
      `INSERT INTO business_settings (setting_key, setting_value) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE setting_value = ?`,
      [key, String(new_pin).trim(), String(new_pin).trim()]
    ).catch(async () => {
      await query(
        `INSERT OR REPLACE INTO business_settings (setting_key, setting_value) VALUES (?, ?)`,
        [key, String(new_pin).trim()]
      );
    });

    res.json({
      success: true,
      message: `${brand === 'surprise_nanova' ? 'Gift Store' : 'T-Shirt Store'} PIN updated successfully!`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
