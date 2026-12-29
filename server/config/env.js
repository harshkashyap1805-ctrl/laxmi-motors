import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');

dotenv.config({ path: path.join(ROOT_DIR, '.env') });
dotenv.config({ path: path.join(ROOT_DIR, 'server', '.env') });

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || 5000),
  MONGODB_URI: process.env.MONGODB_URI || '',
  JWT_SECRET: process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'dev-only-laxmi-motors-change-me-in-env'),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '12h',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  PYTHON_SERVICE_URL: process.env.PYTHON_SERVICE_URL || 'http://127.0.0.1:8000',
  PYTHON_SERVICE_API_KEY: process.env.PYTHON_SERVICE_API_KEY || 'dev-service-key-change-me',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@laxmimotors.local',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
  ADMIN_NAME: process.env.ADMIN_NAME || 'Laxmi Motors Admin',
  PUBLIC_SITE_URL: process.env.PUBLIC_SITE_URL || 'http://localhost:5173',
  ROOT_DIR,
  UPLOADS_DIR: path.join(ROOT_DIR, 'uploads'),
};

if (env.NODE_ENV === 'production' && !env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable must be set in production.');
}
