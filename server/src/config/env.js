import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverDir = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(serverDir, '.env') });

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: Number(process.env.PORT || 5000),
  JWT_SECRET: process.env.JWT_SECRET || 'hastivo-secret-key-2026-production',
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  CV_SERVICE_URL: process.env.CV_SERVICE_URL || 'http://localhost:8001',
  ML_SERVICE_URL: process.env.ML_SERVICE_URL || 'http://localhost:8002',
  MICROSERVICE_URL: process.env.MICROSERVICE_URL || 'http://localhost:5002',
  ALLOWED_ORIGINS: (
    process.env.ALLOWED_ORIGINS ||
    'http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000,http://127.0.0.1:5173'
  )
    .split(',')
    .map((o) => o.trim())
    .filter((o) => o && o !== '*'),
};

export function validateProductionEnv() {
  if (env.NODE_ENV !== 'production') return { valid: true, warnings: [] };
  const missing = [];
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.includes('hastivo-secret-key') || process.env.JWT_SECRET.includes('your-secure')) {
    missing.push('JWT_SECRET');
  }
  if (!process.env.MONGODB_URI || process.env.MONGODB_URI.includes('<password>')) {
    missing.push('MONGODB_URI');
  }
  if (missing.length > 0) {
    throw new Error(`FATAL SECURITY ERROR: Missing or placeholder production env vars: ${missing.join(', ')}`);
  }
  return { valid: true, warnings: [] };
}
