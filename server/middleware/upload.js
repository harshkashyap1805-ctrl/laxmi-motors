import fs from 'fs';
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import { env } from '../config/env.js';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);

function ensureFolder(folder) {
  const dir = path.join(env.UPLOADS_DIR, folder);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function createImageUploader(folder = 'products') {
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, ensureFolder(folder));
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const safeExt = ALLOWED_EXT.has(ext) ? ext : '.jpg';
      const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
      cb(null, unique);
    },
  });

  return multer({
    storage,
    limits: { fileSize: 8 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED_MIME.has(file.mimetype)) {
        return cb(new Error('Only JPG, PNG, and WebP images are allowed.'));
      }
      cb(null, true);
    },
  });
}
