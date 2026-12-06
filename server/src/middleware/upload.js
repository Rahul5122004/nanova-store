import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { query, getActiveClient } from '../db/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadRoot = path.join(__dirname, '../../uploads');

// Ensure upload folders exist
['products', 'qr', 'payments', 'expenses', 'gallery'].forEach((dir) => {
  const fullPath = path.join(uploadRoot, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
});

function getStorage(subFolder) {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      const dest = path.join(uploadRoot, subFolder);
      if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
      }
      cb(null, dest);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `${subFolder}-${uniqueSuffix}${ext}`);
    }
  });
}

function fileFilter(req, file, cb) {
  const allowedExtensions = ['.png', '.jpg', '.jpeg', '.webp', '.svg'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only image files (.png, .jpg, .jpeg, .webp, .svg) are allowed.'));
  }
}

/**
 * Persist an uploaded file into the database `stored_files` table so images survive Render restarts/redeploys.
 */
async function persistFileToDb(file, subFolder) {
  if (!file || !file.path || !fs.existsSync(file.path)) return;
  const filePathUrl = `/uploads/${subFolder}/${file.filename}`;
  const mimeType = file.mimetype || 'image/jpeg';
  const base64Data = fs.readFileSync(file.path).toString('base64');
  const client = getActiveClient();

  try {
    if (client === 'postgres') {
      await query(
        `INSERT INTO stored_files (file_path, mime_type, data_base64)
         VALUES (?, ?, ?)
         ON CONFLICT (file_path) DO UPDATE SET mime_type = EXCLUDED.mime_type, data_base64 = EXCLUDED.data_base64`,
        [filePathUrl, mimeType, base64Data]
      );
    } else if (client === 'mysql') {
      await query(
        `INSERT INTO stored_files (file_path, mime_type, data_base64)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE mime_type = ?, data_base64 = ?`,
        [filePathUrl, mimeType, base64Data, mimeType, base64Data]
      );
    } else {
      await query(
        `INSERT OR REPLACE INTO stored_files (file_path, mime_type, data_base64) VALUES (?, ?, ?)`,
        [filePathUrl, mimeType, base64Data]
      );
    }
  } catch (err) {
    console.warn('[Upload DB Persistence Warning]:', err.message);
  }
}

/**
 * Wrap Multer methods (.single, .array, .fields, .any) so every upload automatically backs up to `stored_files`.
 */
function withDbPersistence(multerInstance, subFolder) {
  const wrapMethod = (methodName) => (...args) => {
    const mw = multerInstance[methodName](...args);
    return (req, res, next) => {
      mw(req, res, async (err) => {
        if (err) return next(err);
        try {
          if (req.file) {
            await persistFileToDb(req.file, subFolder);
          }
          if (Array.isArray(req.files)) {
            for (const f of req.files) {
              await persistFileToDb(f, subFolder);
            }
          } else if (req.files && typeof req.files === 'object') {
            for (const group of Object.values(req.files)) {
              for (const f of group) {
                await persistFileToDb(f, subFolder);
              }
            }
          }
        } catch (persistErr) {
          console.warn('[Persist Middleware Warning]:', persistErr.message);
        }
        next();
      });
    };
  };

  return {
    single: wrapMethod('single'),
    array: wrapMethod('array'),
    fields: wrapMethod('fields'),
    any: wrapMethod('any')
  };
}

export const uploadProductImages = withDbPersistence(
  multer({ storage: getStorage('products'), limits: { fileSize: 10 * 1024 * 1024 }, fileFilter }),
  'products'
);

export const uploadQrCode = withDbPersistence(
  multer({ storage: getStorage('qr'), limits: { fileSize: 5 * 1024 * 1024 }, fileFilter }),
  'qr'
);

export const uploadPaymentProof = withDbPersistence(
  multer({ storage: getStorage('payments'), limits: { fileSize: 8 * 1024 * 1024 }, fileFilter }),
  'payments'
);

export const uploadExpenseReceipt = withDbPersistence(
  multer({ storage: getStorage('expenses'), limits: { fileSize: 8 * 1024 * 1024 }, fileFilter }),
  'expenses'
);

export const uploadGalleryImage = withDbPersistence(
  multer({ storage: getStorage('gallery'), limits: { fileSize: 10 * 1024 * 1024 }, fileFilter }),
  'gallery'
);
