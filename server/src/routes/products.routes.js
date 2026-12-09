import express from 'express';
import { query, getOne } from '../db/index.js';
import { authenticateAdmin } from '../middleware/auth.js';
import { uploadProductImages } from '../middleware/upload.js';

const router = express.Router();

/**
 * Ensure the T-Shirt "Limited Item" category exists in DB (safe for existing Postgres/SQLite)
 */
async function ensureLimitedCategory() {
  let row = await getOne(`SELECT id FROM categories WHERE slug = 'limited-item'`);
  if (!row) {
    const ins = await query(
      `INSERT INTO categories (brand_id, name, slug, description, sort_order, is_active)
       VALUES (1, 'Limited Item', 'limited-item', 'Exclusive single-piece or ultra-limited size drops featured at the top of the store.', 1, 1)`
    );
    return ins.insertId;
  }
  return row.id;
}

/**
 * Public: List all active categories (ensuring Limited Item exists under NANOVA TEES)
 */
router.get('/categories', async (req, res) => {
  try {
    await ensureLimitedCategory();
    const categories = await query(
      `SELECT id, brand_id, name, slug, description, sort_order
       FROM categories
       WHERE is_active = 1
       ORDER BY brand_id ASC, sort_order DESC, id ASC`
    );
    res.json({ success: true, categories });
  } catch (err) {
    console.error('[Get Categories Error]:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Public & Admin: List products
 * Query params: brand (code or id), category (slug or id), search, featured, limit
 */
router.get('/', async (req, res) => {
  try {
    const { brand, category, search, featured, limited, activeOnly = 'true' } = req.query;

    let sql = `
      SELECT p.*, 
             COALESCE(b.name, 'NANOVA') as brand_name, 
             COALESCE(b.code, CASE WHEN p.brand_id = 2 THEN 'surprise_nanova' ELSE 'nanova_tees' END) as brand_code, 
             COALESCE(c.name, 'All') as category_name, 
             COALESCE(c.slug, 'all') as category_slug
      FROM products p
      LEFT JOIN brands b ON p.brand_id = b.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1 AND (p.slug NOT LIKE 'manual-custom-%' AND p.sku NOT LIKE 'MANUAL-%')
    `;
    const params = [];

    if (activeOnly === 'true') {
      sql += ' AND p.is_active = 1';
    }

    if (brand && brand !== 'all' && brand !== 'ALL') {
      if (isNaN(brand)) {
        sql += ` AND (b.code = ? OR REPLACE(b.code, '_', '-') = ? OR (p.brand_id = 1 AND ? IN ('nanova_tees', 'nanova-tees', 'tees')) OR (p.brand_id = 2 AND ? IN ('surprise_nanova', 'surprise-nanova', 'gifts')))`;
        params.push(brand, brand, brand, brand);
      } else {
        sql += ' AND p.brand_id = ?';
        params.push(brand);
      }
    }

    if (category && category !== 'all' && category !== 'ALL') {
      if (isNaN(category)) {
        sql += ' AND (c.slug = ? OR LOWER(c.name) LIKE LOWER(?))';
        params.push(category, `%${category}%`);
      } else {
        sql += ' AND p.category_id = ?';
        params.push(category);
      }
    }

    if (featured === '1' || featured === 'true') {
      sql += ' AND p.is_featured = 1';
    }

    if (limited === '1' || limited === 'true') {
      sql += " AND (p.is_limited_edition = 1 OR c.slug = 'limited-item')";
    }

    if (search) {
      sql += ' AND (LOWER(p.name) LIKE LOWER(?) OR LOWER(p.sku) LIKE LOWER(?) OR LOWER(COALESCE(p.description, \'\')) LIKE LOWER(?))';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY p.is_featured DESC, p.created_at DESC';

    const products = await query(sql, params);

    // Attach variants and total stock for each product
    for (const prod of products) {
      const variants = await query(
        `SELECT id, size, color, color_hex, sku, stock_quantity, purchased_quantity, sold_quantity, low_stock_threshold
         FROM product_variants
         WHERE product_id = ?
         ORDER BY id ASC`,
        [prod.id]
      );
      prod.variants = variants;
      prod.total_stock = variants.reduce((sum, v) => sum + Number(v.stock_quantity), 0);
      prod.in_stock = prod.total_stock > 0;
    }

    const visibleProducts = activeOnly === 'true' ? products.filter((p) => p.total_stock > 0) : products;

    res.json({
      success: true,
      count: visibleProducts.length,
      products: visibleProducts
    });
  } catch (err) {
    console.error('[Get Products Error]:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Public & Admin: Get single product by ID or Slug
 */
router.get('/:idOrSlug', async (req, res) => {
  try {
    const { idOrSlug } = req.params;
    const isId = !isNaN(idOrSlug);

    const product = await getOne(
      `SELECT p.*, 
              COALESCE(b.name, 'NANOVA') as brand_name, 
              COALESCE(b.code, CASE WHEN p.brand_id = 2 THEN 'surprise_nanova' ELSE 'nanova_tees' END) as brand_code, 
              COALESCE(b.phone, '8903541632') as brand_phone, 
              COALESCE(b.instagram_handle, CASE WHEN p.brand_id = 2 THEN '@surprise_nanova' ELSE '@nanova_tees' END) as instagram_handle, 
              COALESCE(c.name, 'All') as category_name, 
              COALESCE(c.slug, 'all') as category_slug
       FROM products p
       LEFT JOIN brands b ON p.brand_id = b.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE ${isId ? 'p.id = ?' : 'p.slug = ?'}`,
      [idOrSlug]
    );

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    // Fetch size & colour variants with exact stock
    const variants = await query(
      `SELECT * FROM product_variants WHERE product_id = ? ORDER BY id ASC`,
      [product.id]
    );

    // Fetch additional gallery images
    const images = await query(
      `SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order ASC, id ASC`,
      [product.id]
    );

    product.variants = variants;
    product.images = images;
    product.total_stock = variants.reduce((sum, v) => sum + Number(v.stock_quantity), 0);
    product.in_stock = product.total_stock > 0;

    res.json({
      success: true,
      product
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Admin: Create Product
 * Supports single image upload (accepted via 'image' or 'front_image' field)
 */
router.post(
  '/',
  authenticateAdmin,
  uploadProductImages.any(),
  async (req, res) => {
    try {
      const {
        brand_id,
        category_id,
        sku,
        name,
        slug,
        description,
        purchase_cost,
        selling_price,
        model_3d_type = 'garment',
        customization_allowed = 0,
        customization_placeholder = '',
        is_featured = 1,
        is_new_arrival = 1,
        is_best_seller = 0,
        is_limited_edition = 0,
        variantsJson,
        variants: bodyVariants,
        initial_stock,
        stock_quantity,
        units
      } = req.body;

      const uploadedFile = req.files?.find(f => f.fieldname === 'image' || f.fieldname === 'front_image') || req.files?.[0];
      const singleImgUrl = uploadedFile
        ? `/uploads/products/${uploadedFile.filename}`
        : req.body.image_url || req.body.front_image_url || '/images/products/tee-cyber-front.png';

      const finalSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const prefix = Number(brand_id) === 1 ? 'NT' : 'SN';
      const cleanName = (name || 'ITEM').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      const randomSuffix = Math.floor(100 + Math.random() * 900);
      const finalSku = (sku && sku.trim()) ? sku.trim().toUpperCase() : `${prefix}-${cleanName}-${randomSuffix}`;

      const resolvedBrandId = Number(brand_id || 1);
      let resolvedCategoryId = category_id;
      let isLimitedCategory = false;
      if (String(category_id) === 'limited-item') {
        resolvedCategoryId = await ensureLimitedCategory();
        isLimitedCategory = true;
      } else if (resolvedCategoryId && !isNaN(resolvedCategoryId)) {
        const catRow = await getOne('SELECT slug FROM categories WHERE id = ?', [Number(resolvedCategoryId)]);
        if (catRow?.slug === 'limited-item') isLimitedCategory = true;
      }

      const rawLim = is_limited_edition === true || is_limited_edition === 'true' || Number(is_limited_edition) === 1;
      const finalIsLimited = resolvedBrandId === 1 && (isLimitedCategory || rawLim) ? 1 : 0;

      const prodRes = await query(
        `INSERT INTO products (
          brand_id, category_id, sku, name, slug, description,
          purchase_cost, selling_price, front_image, back_image,
          model_3d_type, customization_allowed, customization_placeholder,
          is_active, is_featured, is_new_arrival, is_best_seller, is_limited_edition
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, 1, ?, ?, ?, ?)`,
        [
          resolvedBrandId,
          resolvedCategoryId,
          finalSku,
          name,
          finalSlug,
          description,
          Number(purchase_cost || 0),
          Number(selling_price || 0),
          singleImgUrl,
          model_3d_type,
          customization_allowed ? 1 : 0,
          customization_placeholder,
          is_featured ? 1 : 0,
          is_new_arrival ? 1 : 0,
          is_best_seller ? 1 : 0,
          finalIsLimited
        ]
      );

      const productId = prodRes.insertId;

      // Parse and insert variants (supports variants, variantsJson, and direct stock units)
      const rawVariants = req.body.variants || req.body.variantsJson || bodyVariants;
      let variantsList = [];
      if (rawVariants) {
        try {
          variantsList = typeof rawVariants === 'string' ? JSON.parse(rawVariants) : rawVariants;
        } catch (e) {
          variantsList = [];
        }
      }

      const directUnits = Number(initial_stock || stock_quantity || units || req.body.initial_stock || req.body.stock_quantity || req.body.units || 0);

      // If variants array is empty, automatically create a standard variant with directUnits
      if (!Array.isArray(variantsList) || variantsList.length === 0) {
        variantsList = [
          { size: 'Standard', color: 'Default', color_hex: '#ffffff', stock_quantity: directUnits, low_stock_threshold: 5 }
        ];
      }

      const createdVariantsInfo = [];
      const usedSkus = new Set();
      for (let idx = 0; idx < variantsList.length; idx++) {
        const v = variantsList[idx];
        const cleanSize = (v.size || 'Standard').trim();
        const cleanColor = (v.color || 'Default').trim();
        let vSku = `${finalSku}-${cleanSize.replace(/\s+/g, '')}-${cleanColor.replace(/\s+/g, '')}`.toUpperCase();
        if (usedSkus.has(vSku)) {
          vSku = `${vSku}-${idx + 1}`;
        }
        usedSkus.add(vSku);

        const initStock = Math.max(0, Number(v.stock_quantity !== undefined ? v.stock_quantity : (finalIsLimited ? 1 : 0)));

        const vRes = await query(
          `INSERT INTO product_variants (product_id, size, color, color_hex, sku, stock_quantity, purchased_quantity, sold_quantity, low_stock_threshold)
           VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)`,
          [productId, cleanSize, cleanColor, v.color_hex || '#000000', vSku, initStock, initStock, v.low_stock_threshold || 5]
        );

        createdVariantsInfo.push({
          variantId: vRes.insertId,
          size: cleanSize,
          color: cleanColor,
          stock: initStock
        });

        if (initStock > 0) {
          await query(
            `INSERT INTO inventory_transactions (product_id, variant_id, brand_id, transaction_type, quantity_change, previous_stock, new_stock, reference_id, reason, created_by)
             VALUES (?, ?, ?, 'PURCHASE', ?, 0, ?, 'INITIAL-PRODUCT-CREATION', 'Initial stock assignment on product create', ?)`,
            [productId, vRes.insertId, brand_id, initStock, initStock, req.admin.username]
          );
        }
      }

      // Automatically register initial procurement batch in Supplier Purchases
      const totalUnits = createdVariantsInfo.reduce((sum, item) => sum + item.stock, 0);
      const unitCost = Number(purchase_cost || 0);
      if (totalUnits > 0) {
        try {
          const supplier = await getOne(
            'SELECT id FROM suppliers WHERE id = ? OR 1=1 ORDER BY id ASC LIMIT 1',
            [Number(brand_id) === 2 ? 2 : 1]
          );
          const supplierId = supplier ? supplier.id : 1;
          const poNumber = `PO-${Number(brand_id) === 2 ? 'SN' : 'NT'}-${Date.now().toString().slice(-6)}`;
          const totalAmount = totalUnits * unitCost;
          const todayDate = new Date().toISOString().split('T')[0];

          const purRes = await query(
            `INSERT INTO purchases (purchase_number, supplier_id, brand_id, purchase_date, total_amount, additional_expenses, notes, created_by)
             VALUES (?, ?, ?, ?, ?, 0, ?, ?)`,
            [poNumber, supplierId, brand_id, todayDate, totalAmount, `Initial stock procurement for "${name}"`, req.admin.username]
          );

          for (const vi of createdVariantsInfo) {
            if (vi.stock > 0) {
              await query(
                `INSERT INTO purchase_items (purchase_id, product_id, variant_id, size, color, quantity, unit_cost, total_cost)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [purRes.insertId, productId, vi.variantId, vi.size, vi.color, vi.stock, unitCost, vi.stock * unitCost]
              );
            }
          }
        } catch (poErr) {
          console.warn('[Auto-Purchase Warning]:', poErr.message);
        }
      }

      res.status(201).json({
        success: true,
        message: 'Product created successfully!',
        productId
      });
    } catch (err) {
      console.error('[Create Product Error]:', err);
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * Admin: Update Product
 */
router.put(
  '/:id',
  authenticateAdmin,
  uploadProductImages.any(),
  async (req, res) => {
    try {
      const { id } = req.params;
      const {
        brand_id,
        category_id,
        name,
        sku,
        description,
        purchase_cost,
        selling_price,
        is_active,
        is_featured,
        is_new_arrival,
        is_best_seller,
        is_limited_edition,
        customization_allowed,
        customization_placeholder
      } = req.body;

      const existing = await getOne('SELECT * FROM products WHERE id = ?', [id]);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Product not found.' });
      }

      const toOptInt = (v) => (v !== undefined && v !== null && v !== '' && !isNaN(Number(v)) ? Number(v) : null);
      const toOptNum = (v) => (v !== undefined && v !== null && v !== '' && !isNaN(Number(v)) ? Number(v) : null);
      const toFlag = (v) => {
        if (v === undefined || v === null || v === '') return null;
        if (v === true || v === 'true' || v === 1 || v === '1') return 1;
        return 0;
      };

      const uploadedFile = req.files?.find(f => f.fieldname === 'image' || f.fieldname === 'front_image') || req.files?.[0];
      const singleImgUrl = uploadedFile
        ? `/uploads/products/${uploadedFile.filename}`
        : req.body.image_url || req.body.front_image_url || existing.front_image;

      const effBrandIdForUpdate = toOptInt(brand_id) ?? existing.brand_id;
      let resolvedUpdCatId = toOptInt(category_id);
      let updIsLimitedCat = false;
      if (String(category_id) === 'limited-item') {
        resolvedUpdCatId = await ensureLimitedCategory();
        updIsLimitedCat = true;
      } else if (resolvedUpdCatId !== null) {
        const catRow = await getOne('SELECT slug FROM categories WHERE id = ?', [resolvedUpdCatId]);
        if (catRow?.slug === 'limited-item') updIsLimitedCat = true;
      }

      const explicitLimitedFlag = toFlag(is_limited_edition);
      const nextLimitedFlag =
        effBrandIdForUpdate !== 1
          ? 0
          : updIsLimitedCat
          ? 1
          : explicitLimitedFlag !== null
          ? explicitLimitedFlag
          : null;

      await query(
        `UPDATE products SET
          brand_id = COALESCE(?, brand_id),
          category_id = COALESCE(?, category_id),
          name = COALESCE(?, name),
          sku = COALESCE(?, sku),
          description = COALESCE(?, description),
          purchase_cost = COALESCE(?, purchase_cost),
          selling_price = COALESCE(?, selling_price),
          front_image = ?,
          is_active = COALESCE(?, is_active),
          is_featured = COALESCE(?, is_featured),
          is_new_arrival = COALESCE(?, is_new_arrival),
          is_best_seller = COALESCE(?, is_best_seller),
          is_limited_edition = COALESCE(?, is_limited_edition),
          customization_allowed = COALESCE(?, customization_allowed),
          customization_placeholder = COALESCE(?, customization_placeholder),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?`,
        [
          toOptInt(brand_id),
          resolvedUpdCatId,
          name !== undefined && name !== '' ? name : null,
          sku !== undefined && sku !== '' ? String(sku).trim().toUpperCase() : null,
          description !== undefined ? description : null,
          toOptNum(purchase_cost),
          toOptNum(selling_price),
          singleImgUrl,
          toFlag(is_active),
          toFlag(is_featured),
          toFlag(is_new_arrival),
          toFlag(is_best_seller),
          nextLimitedFlag,
          toFlag(customization_allowed),
          customization_placeholder !== undefined ? customization_placeholder : null,
          id
        ]
      );

      // Update variant labels / stock or add new variants if variantsJson provided
      const rawVariants = req.body.variants || req.body.variantsJson;
      if (rawVariants) {
        let parsedVariants = [];
        try {
          parsedVariants = typeof rawVariants === 'string' ? JSON.parse(rawVariants) : rawVariants;
        } catch (_) {
          parsedVariants = [];
        }
        if (Array.isArray(parsedVariants)) {
          const effSku = (sku && sku.trim()) ? sku.trim().toUpperCase() : existing.sku;
          const effBrandId = toOptInt(brand_id) ?? existing.brand_id;
          for (const v of parsedVariants) {
            const cleanSize = (v.size || 'Standard').trim();
            const cleanColor = (v.color || 'Default').trim();
            if (v.id) {
              await query(
                `UPDATE product_variants SET size = ?, color = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND product_id = ?`,
                [cleanSize, cleanColor, v.id, id]
              );
            } else {
              const targetStock = Math.max(0, parseInt(v.stock_quantity ?? v.new_stock ?? 0, 10) || 0);
              const existingCombo = await getOne(
                `SELECT id, stock_quantity FROM product_variants WHERE product_id = ? AND LOWER(size) = LOWER(?) AND LOWER(color) = LOWER(?)`,
                [id, cleanSize, cleanColor]
              );
              if (existingCombo) {
                const prevStock = Number(existingCombo.stock_quantity || 0);
                const diff = targetStock - prevStock;
                await query(
                  `UPDATE product_variants SET size = ?, color = ?, stock_quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
                  [cleanSize, cleanColor, targetStock, existingCombo.id]
                );
                if (diff !== 0) {
                  await query(
                    `INSERT INTO inventory_transactions (product_id, variant_id, brand_id, transaction_type, quantity_change, previous_stock, new_stock, reference_id, reason, created_by)
                     VALUES (?, ?, ?, 'ADJUSTMENT', ?, ?, ?, ?, 'Updated variant via Product Edit', ?)`,
                    [id, existingCombo.id, effBrandId, diff, prevStock, targetStock, `ADJ-${Date.now()}`, req.admin.username]
                  );
                }
              } else {
                const vSku = `${effSku}-${cleanSize.replace(/\s+/g, '')}-${cleanColor.replace(/\s+/g, '')}-${Date.now().toString().slice(-4)}`.toUpperCase();
                const insV = await query(
                  `INSERT INTO product_variants (product_id, size, color, color_hex, sku, stock_quantity, purchased_quantity, sold_quantity, low_stock_threshold)
                   VALUES (?, ?, ?, ?, ?, ?, ?, 0, 5)`,
                  [id, cleanSize, cleanColor, v.color_hex || '#111111', vSku, targetStock, targetStock]
                );
                if (targetStock > 0) {
                  await query(
                    `INSERT INTO inventory_transactions (product_id, variant_id, brand_id, transaction_type, quantity_change, previous_stock, new_stock, reference_id, reason, created_by)
                     VALUES (?, ?, ?, 'PURCHASE', ?, 0, ?, ?, 'Added variant via Product Edit', ?)`,
                    [id, insV.insertId, effBrandId, targetStock, targetStock, `ADJ-${Date.now()}`, req.admin.username]
                  );
                }
              }
            }
          }
        }
      }

      // Also update single variant stock if stock_quantity or initial_stock is provided
      const directUnits = req.body.stock_quantity ?? req.body.initial_stock ?? req.body.units;
      if (directUnits !== undefined && directUnits !== null && !isNaN(directUnits)) {
        const targetUnits = Math.max(0, parseInt(directUnits, 10));
        const vars = await query('SELECT id, stock_quantity FROM product_variants WHERE product_id = ? ORDER BY id ASC', [id]);
        if (vars.length > 0) {
          const firstV = vars[0];
          const diff = targetUnits - Number(firstV.stock_quantity);
          await query('UPDATE product_variants SET stock_quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [targetUnits, firstV.id]);
          if (diff !== 0) {
            await query(
              `INSERT INTO inventory_transactions (product_id, variant_id, brand_id, transaction_type, quantity_change, previous_stock, new_stock, reference_id, reason, created_by)
               VALUES (?, ?, ?, 'ADJUSTMENT', ?, ?, ?, ?, 'Stock update via Product Edit', ?)`,
              [id, firstV.id, existing.brand_id, diff, firstV.stock_quantity, targetUnits, `ADJ-${Date.now()}`, req.admin.username]
            );
          }
        }
      }

      res.json({
        success: true,
        message: 'Product updated successfully.'
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * Admin: Delete Product (PostgreSQL & SQLite FK-safe cascade + stored_files cleanup)
 */
router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const prod = await getOne('SELECT front_image, back_image FROM products WHERE id = ?', [id]);
    const extraImgs = await query('SELECT image_url FROM product_images WHERE product_id = ?', [id]);

    await query('DELETE FROM inventory_transactions WHERE product_id = ?', [id]);
    await query(
      `DELETE FROM order_items WHERE product_id = ? OR variant_id IN (SELECT id FROM product_variants WHERE product_id = ?)`,
      [id, id]
    );
    await query(
      `DELETE FROM purchase_items WHERE product_id = ? OR variant_id IN (SELECT id FROM product_variants WHERE product_id = ?)`,
      [id, id]
    );
    await query('DELETE FROM product_images WHERE product_id = ?', [id]);
    await query('DELETE FROM product_variants WHERE product_id = ?', [id]);
    await query('DELETE FROM products WHERE id = ?', [id]);

    // Remove orphaned stored_files entries for uploaded product photos
    const candidateUrls = [prod?.front_image, prod?.back_image, ...extraImgs.map((r) => r.image_url)]
      .filter((u) => typeof u === 'string' && u.startsWith('/uploads/'));
    for (const fileUrl of new Set(candidateUrls)) {
      try {
        const stillUsed = await getOne(
          'SELECT id FROM products WHERE front_image = ? OR back_image = ? LIMIT 1',
          [fileUrl, fileUrl]
        );
        if (!stillUsed) {
          await query('DELETE FROM stored_files WHERE file_path = ?', [fileUrl]);
        }
      } catch (_) {}
    }

    res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (err) {
    console.error('[Delete Product Error]:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
