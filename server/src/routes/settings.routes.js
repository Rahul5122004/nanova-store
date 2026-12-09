import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { query, getOne, upsertBusinessSetting, getActiveClient, syncPostgresSequences } from '../db/index.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { getSocketIO } from '../services/notificationService.js';
import { getBrandPin } from './auth.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.join(__dirname, '../../uploads');

const router = express.Router();

/**
 * Admin: Storage & Persistence Health Check
 * GET /api/settings/storage-status
 */
router.get('/storage-status', authenticateAdmin, async (req, res) => {
  const dbClient = getActiveClient();
  const isRender = Boolean(process.env.RENDER || process.env.RENDER_EXTERNAL_URL);
  const isPersistent = dbClient === 'postgres' || dbClient === 'mysql';
  res.json({
    success: true,
    dbClient,
    isRender,
    isPersistent
  });
});

/**
 * Public & Admin: Get All Settings and Brands Contacts
 */
router.get('/', async (req, res) => {
  try {
    const brands = await query('SELECT * FROM brands ORDER BY id ASC');
    const settingsRows = await query('SELECT setting_key, setting_value, setting_group FROM business_settings');

    const settings = {};
    const sensitiveKeys = new Set(['tees_dashboard_pin', 'gifts_dashboard_pin', 'email_smtp_pass']);
    settingsRows.forEach((r) => {
      if (!sensitiveKeys.has(r.setting_key)) {
        settings[r.setting_key] = r.setting_value;
      }
    });

    res.json({
      success: true,
      brands,
      settings
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Admin: Update Business Contacts & Brand Info
 * PUT /api/settings/brands/:id
 */
router.put('/brands/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { phone, whatsapp, instagram_handle, instagram_url, tagline } = req.body;

    await query(
      `UPDATE brands SET 
        phone = COALESCE(?, phone),
        whatsapp = COALESCE(?, whatsapp),
        instagram_handle = COALESCE(?, instagram_handle),
        instagram_url = COALESCE(?, instagram_url),
        tagline = COALESCE(?, tagline)
       WHERE id = ?`,
      [phone, whatsapp, instagram_handle, instagram_url, tagline, id]
    );

    // Broadcast realtime update to all storefront tabs
    const io = getSocketIO();
    if (io) {
      io.emit('settings:updated');
    }

    res.json({ success: true, message: 'Brand contacts updated successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Admin: Update General Business Settings
 * PUT /api/settings
 */
router.put('/', authenticateAdmin, async (req, res) => {
  try {
    const { settings } = req.body; // { key: value }

    if (settings && typeof settings === 'object') {
      for (const [key, value] of Object.entries(settings)) {
        await upsertBusinessSetting(key, value);
      }
    }

    // Broadcast realtime update to all storefront tabs
    const io = getSocketIO();
    if (io) {
      io.emit('settings:updated');
    }

    res.json({ success: true, message: 'Settings saved successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Admin: Delete All Products Only
 * POST /api/settings/delete-all-products
 */
router.post('/delete-all-products', authenticateAdmin, async (req, res) => {
  try {
    await query('DELETE FROM inventory_transactions');
    await query('DELETE FROM order_items');
    await query('DELETE FROM purchase_items');
    await query('DELETE FROM product_images');
    await query('DELETE FROM product_variants');
    await query('DELETE FROM products');
    try {
      await query("DELETE FROM stored_files WHERE file_path LIKE '/uploads/products/%'");
    } catch (_) {}

    res.json({
      success: true,
      message: 'All catalog products, variants, and stock transactions have been deleted.'
    });
  } catch (err) {
    console.error('[Delete All Products Error]:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Admin: Delete All Customers Only
 * POST /api/settings/delete-all-customers
 */
router.post('/delete-all-customers', authenticateAdmin, async (req, res) => {
  try {
    try {
      await query('PRAGMA foreign_keys = OFF');
    } catch (_) {}
    // Delete dependent order records first so FK constraints on PostgreSQL/MySQL stay satisfied
    await query('DELETE FROM order_items');
    await query('DELETE FROM invoices');
    await query('DELETE FROM payments');
    await query('DELETE FROM orders');
    await query('DELETE FROM customers');
    try {
      await query('PRAGMA foreign_keys = ON');
    } catch (_) {}

    res.json({
      success: true,
      message: 'All customer profiles and contact directories have been deleted.'
    });
  } catch (err) {
    console.error('[Delete All Customers Error]:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Admin: Delete All Orders & Bills Only
 * POST /api/settings/delete-all-orders
 */
router.post('/delete-all-orders', authenticateAdmin, async (req, res) => {
  try {
    await query('DELETE FROM order_items');
    await query('DELETE FROM invoices');
    await query('DELETE FROM payments');
    await query('DELETE FROM orders');

    res.json({
      success: true,
      message: 'All customer orders, manual generated bills, invoices, and payment receipts have been deleted.'
    });
  } catch (err) {
    console.error('[Delete All Orders Error]:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Admin: Delete All Purchases Only
 * POST /api/settings/delete-all-purchases
 */
router.post('/delete-all-purchases', authenticateAdmin, async (req, res) => {
  try {
    await query('DELETE FROM purchase_items');
    await query('DELETE FROM purchases');

    res.json({
      success: true,
      message: 'All supplier purchase batches have been deleted.'
    });
  } catch (err) {
    console.error('[Delete All Purchases Error]:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Admin: Delete All Expenses Only
 * POST /api/settings/delete-all-expenses
 */
router.post('/delete-all-expenses', authenticateAdmin, async (req, res) => {
  try {
    await query('DELETE FROM expenses');

    res.json({
      success: true,
      message: 'All recorded expenses have been deleted.'
    });
  } catch (err) {
    console.error('[Delete All Expenses Error]:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Admin: Seed / Restore Sample Catalog Products & Stock
 * POST /api/settings/seed-catalog
 */
router.post('/seed-catalog', authenticateAdmin, async (req, res) => {
  try {
    const { seedDatabase } = await import('../db/seed.js');
    await seedDatabase(true);

    res.json({
      success: true,
      message: 'Sample products, stock, and supplier purchases restored successfully!'
    });
  } catch (err) {
    console.error('[Seed Catalog Error]:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Admin: Brand-Specific & PIN-Protected Clear Data
 * POST /api/settings/clear-brand-data
 * Body: { brand: 'nanova_tees' | 'surprise_nanova', target: 'products' | 'orders' | 'expenses' | 'customers' | 'all', pin }
 */
router.post('/clear-brand-data', authenticateAdmin, async (req, res) => {
  try {
    const { brand, target, pin } = req.body;

    if (!brand || !target || !pin) {
      return res.status(400).json({
        success: false,
        message: 'Store brand, data target, and Manager PIN are required.'
      });
    }

    const validPin = await getBrandPin(brand);
    if (String(pin).trim() !== validPin) {
      return res.status(403).json({
        success: false,
        message: `Invalid Manager PIN for ${brand === 'surprise_nanova' ? 'Gift Store (Surprise Nanova)' : 'T-Shirt Store (Nanova Tees)'}.`
      });
    }

    const brandId = brand === 'surprise_nanova' ? 2 : 1;
    const storeLabel = brand === 'surprise_nanova' ? 'Surprise Nanova (Gifts)' : 'Nanova Tees (T-Shirts)';

    // Step 1: Delete orders/invoices/payments FIRST when target is 'orders', 'customers', or 'all' (PostgreSQL FK-safe)
    if (target === 'orders' || target === 'customers' || target === 'all') {
      try {
        const payRows = await query(
          'SELECT screenshot_url FROM payments WHERE order_id IN (SELECT id FROM orders WHERE brand_id = ?) AND screenshot_url IS NOT NULL',
          [brandId]
        );
        for (const r of payRows) {
          if (r.screenshot_url?.startsWith('/uploads/')) {
            await query('DELETE FROM stored_files WHERE file_path = ?', [r.screenshot_url]);
          }
        }
      } catch (_) {}
      await query('DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE brand_id = ?)', [brandId]);
      await query('DELETE FROM invoices WHERE brand_id = ? OR order_id IN (SELECT id FROM orders WHERE brand_id = ?)', [brandId, brandId]);
      await query('DELETE FROM payments WHERE order_id IN (SELECT id FROM orders WHERE brand_id = ?)', [brandId]);
      await query('DELETE FROM orders WHERE brand_id = ?', [brandId]);

      if (target === 'orders') {
        await query(
          `UPDATE customers SET
             total_orders = COALESCE((SELECT COUNT(*) FROM orders WHERE orders.customer_id = customers.id), 0),
             total_spent = COALESCE((SELECT SUM(final_amount) FROM orders WHERE orders.customer_id = customers.id), 0)`
        );
      }
    }

    // Step 2: Delete products, variants, purchases, and stored product photos (PostgreSQL FK-safe)
    if (target === 'products' || target === 'all') {
      try {
        const prodImgs = await query('SELECT front_image, back_image FROM products WHERE brand_id = ?', [brandId]);
        const extraImgs = await query(
          'SELECT image_url FROM product_images WHERE product_id IN (SELECT id FROM products WHERE brand_id = ?)',
          [brandId]
        );
        const paths = [
          ...prodImgs.flatMap((r) => [r.front_image, r.back_image]),
          ...extraImgs.map((r) => r.image_url)
        ].filter((u) => typeof u === 'string' && u.startsWith('/uploads/'));
        for (const p of new Set(paths)) {
          await query('DELETE FROM stored_files WHERE file_path = ?', [p]);
        }
      } catch (_) {}

      await query(
        'DELETE FROM inventory_transactions WHERE brand_id = ? OR product_id IN (SELECT id FROM products WHERE brand_id = ?)',
        [brandId, brandId]
      );
      await query(
        `DELETE FROM order_items
         WHERE product_id IN (SELECT id FROM products WHERE brand_id = ?)
            OR variant_id IN (SELECT id FROM product_variants WHERE product_id IN (SELECT id FROM products WHERE brand_id = ?))`,
        [brandId, brandId]
      );
      await query(
        `DELETE FROM purchase_items
         WHERE purchase_id IN (SELECT id FROM purchases WHERE brand_id = ?)
            OR product_id IN (SELECT id FROM products WHERE brand_id = ?)
            OR variant_id IN (SELECT id FROM product_variants WHERE product_id IN (SELECT id FROM products WHERE brand_id = ?))`,
        [brandId, brandId, brandId]
      );
      await query('DELETE FROM purchases WHERE brand_id = ?', [brandId]);
      await query('DELETE FROM product_images WHERE product_id IN (SELECT id FROM products WHERE brand_id = ?)', [brandId]);
      await query('DELETE FROM product_variants WHERE product_id IN (SELECT id FROM products WHERE brand_id = ?)', [brandId]);
      await query('DELETE FROM products WHERE brand_id = ?', [brandId]);
    }

    // Step 3: Expenses
    if (target === 'expenses' || target === 'all') {
      await query('DELETE FROM expenses WHERE brand_id = ?', [brandId]);
    }

    // Step 4: Orphan customers & store gallery moments
    if (target === 'customers' || target === 'all') {
      await query(
        `DELETE FROM customers WHERE id NOT IN (SELECT DISTINCT customer_id FROM orders WHERE customer_id IS NOT NULL)`
      );
    }

    if (target === 'all') {
      try {
        const galRows = await query('SELECT image_url FROM gallery_moments WHERE brand_id = ?', [brandId]);
        for (const g of galRows) {
          if (g.image_url?.startsWith('/uploads/')) {
            await query('DELETE FROM stored_files WHERE file_path = ?', [g.image_url]);
          }
        }
      } catch (_) {}
      await query('DELETE FROM gallery_moments WHERE brand_id = ?', [brandId]);
    }

    const targetNames = {
      products: 'Products & Stock',
      orders: 'Orders, Bills & Invoices',
      expenses: 'Operating Expenses',
      customers: 'Customer Directory',
      all: 'ALL Store Data'
    };

    res.json({
      success: true,
      message: `${storeLabel} — ${targetNames[target] || target} cleared successfully!`
    });
  } catch (err) {
    console.error('[Clear Brand Data Error]:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Admin: Master Reset - Wipe All Data to make website 100% blank
 * POST /api/settings/reset-all
 */
router.post('/reset-all', authenticateAdmin, async (req, res) => {
  try {
    await query('DELETE FROM order_items');
    await query('DELETE FROM invoices');
    await query('DELETE FROM payments');
    await query('DELETE FROM orders');
    await query('DELETE FROM purchase_items');
    await query('DELETE FROM purchases');
    await query('DELETE FROM inventory_transactions');
    await query('DELETE FROM product_images');
    await query('DELETE FROM product_variants');
    await query('DELETE FROM products');
    await query('DELETE FROM customers');
    await query('DELETE FROM expenses');
    await query('DELETE FROM notifications');
    await query('DELETE FROM gallery_moments');
    try {
      await query(
        `DELETE FROM stored_files
         WHERE file_path LIKE '/uploads/products/%'
            OR file_path LIKE '/uploads/gallery/%'
            OR file_path LIKE '/uploads/payments/%'
            OR file_path LIKE '/uploads/invoices/%'`
      );
    } catch (_) {}

    res.json({
      success: true,
      message: 'Website data completely wiped. The website is now 100% fresh and blank!'
    });
  } catch (err) {
    console.error('[Reset All Error]:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Admin: Export Complete Store Backup (Catalog, Images, Orders, Customers, Expenses, Settings)
 * GET /api/settings/export-backup
 */
router.get('/export-backup', authenticateAdmin, async (req, res) => {
  try {
    const tables = [
      'brands',
      'categories',
      'suppliers',
      'products',
      'product_variants',
      'product_images',
      'purchases',
      'purchase_items',
      'inventory_transactions',
      'customers',
      'orders',
      'order_items',
      'invoices',
      'payments',
      'expenses',
      'business_settings',
      'payment_settings',
      'gallery_moments',
      'stored_files'
    ];

    const data = {};
    for (const tbl of tables) {
      data[tbl] = await query(`SELECT * FROM ${tbl} ORDER BY id ASC`);
    }

    const payload = {
      exportedAt: new Date().toISOString(),
      version: 1,
      dbClient: getActiveClient(),
      data
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=nanova-backup-${new Date().toISOString().slice(0, 10)}.json`);
    res.send(JSON.stringify(payload));
  } catch (err) {
    console.error('[Export Backup Error]:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Admin: Restore Complete Store Backup from JSON
 * POST /api/settings/import-backup
 */
router.post('/import-backup', authenticateAdmin, async (req, res) => {
  try {
    const { data } = req.body || {};
    if (!data || typeof data !== 'object') {
      return res.status(400).json({ success: false, message: 'Invalid backup JSON payload.' });
    }

    // Clear existing catalog/operational tables cleanly in FK order (keep admins untouched)
    const clearOrder = [
      'order_items',
      'invoices',
      'payments',
      'orders',
      'inventory_transactions',
      'purchase_items',
      'purchases',
      'product_images',
      'product_variants',
      'products',
      'customers',
      'expenses',
      'gallery_moments',
      'stored_files',
      'suppliers',
      'categories',
      'brands',
      'business_settings',
      'payment_settings'
    ];

    try { await query('PRAGMA foreign_keys = OFF'); } catch (_) {}
    for (const tbl of clearOrder) {
      await query(`DELETE FROM ${tbl}`);
    }

    const insertOrder = [
      'brands',
      'categories',
      'suppliers',
      'products',
      'product_variants',
      'product_images',
      'purchases',
      'purchase_items',
      'inventory_transactions',
      'customers',
      'orders',
      'order_items',
      'invoices',
      'payments',
      'expenses',
      'business_settings',
      'payment_settings',
      'gallery_moments',
      'stored_files'
    ];

    let totalRows = 0;
    for (const tbl of insertOrder) {
      const rows = Array.isArray(data[tbl]) ? data[tbl] : [];
      for (const row of rows) {
        const cols = Object.keys(row);
        if (cols.length === 0) continue;
        const placeholders = cols.map(() => '?').join(', ');
        const values = cols.map((c) => row[c]);
        await query(
          `INSERT INTO ${tbl} (${cols.join(', ')}) VALUES (${placeholders})`,
          values
        );
        totalRows++;
      }
    }

    // Re-hydrate stored_files back onto disk cache
    const files = Array.isArray(data.stored_files) ? data.stored_files : [];
    for (const f of files) {
      if (f?.file_path && f?.data_base64) {
        const rel = String(f.file_path).replace(/^\/uploads\//, '');
        const target = path.join(uploadsRoot, rel);
        if (target.startsWith(uploadsRoot)) {
          fs.mkdirSync(path.dirname(target), { recursive: true });
          fs.writeFileSync(target, Buffer.from(f.data_base64, 'base64'));
        }
      }
    }

    try { await query('PRAGMA foreign_keys = ON'); } catch (_) {}
    await syncPostgresSequences(insertOrder);

    res.json({
      success: true,
      message: `Backup restored cleanly (${totalRows} records & ${files.length} images restored)!`
    });
  } catch (err) {
    console.error('[Import Backup Error]:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
