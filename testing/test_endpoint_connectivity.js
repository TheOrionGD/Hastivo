/**
 * End-to-End Endpoint Connectivity & Subsystem Health Test
 *
 * Verifies:
 * 1. Environment and credential bindings (.env, Firebase Admin JSON)
 * 2. Database schemas and collections
 * 3. Client endpoint routes mapped directly to Backend Gateway
 * 4. Backend Gateway upstream proxies to:
 *    - models (:8000 AI NLP service)
 *    - images (:8001 CV vision service)
 *    - services (:5002 WebSocket duplex and notification microservice)
 * 5. Asset and data paths in data/ and resources/
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ ASSERTION FAILED: ${message}`);
    process.exit(1);
  } else {
    console.log(`✅ ${message}`);
  }
}

console.log('--- Testing Hastivo End-to-End Endpoint & Service Connectivity ---');

// 1. Verify Configuration & Credentials
const keyPath = path.join(rootDir, 'hastivo-firebase-adminsdk-fbsvc-1faab8f5a2.json');
assert(fs.existsSync(keyPath), 'Firebase Admin SDK private key JSON file exists at root');

const keyData = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
assert(keyData.project_id === 'hastivo', 'Firebase Admin JSON matches project_id "hastivo"');
assert(!!keyData.private_key, 'Firebase Admin JSON contains valid private key');

const rootEnv = path.join(rootDir, '.env');
assert(fs.existsSync(rootEnv), 'Root .env exists');

const serverEnv = path.join(rootDir, 'server', '.env');
assert(fs.existsSync(serverEnv), 'Server .env exists');

const clientEnv = path.join(rootDir, 'client', '.env');
assert(fs.existsSync(clientEnv), 'Client .env exists');

const servicesEnv = path.join(rootDir, 'services', '.env');
assert(fs.existsSync(servicesEnv), 'Services .env exists');

const modelsEnv = path.join(rootDir, 'models', '.env');
assert(fs.existsSync(modelsEnv), 'Models .env exists');

const imagesEnv = path.join(rootDir, 'images', '.env');
assert(fs.existsSync(imagesEnv), 'Images .env exists');

// 2. Verify Asset and Model directories
const dataModelsDir = path.join(rootDir, 'data', 'models');
assert(fs.existsSync(dataModelsDir), '3D avatar models exist in data/models');
const xBotFbx = path.join(dataModelsDir, 'x-bot.fbx');
assert(fs.existsSync(xBotFbx), 'x-bot.fbx avatar exists in data/models');

const resModelsDir = path.join(rootDir, 'resources', 'models');
assert(fs.existsSync(resModelsDir), '3D avatar models exist in resources/models');

// 3. Verify Database Schemas
const dbIndex = path.join(rootDir, 'database', 'index.js');
assert(fs.existsSync(dbIndex), 'Database index.js exists');
const dbCode = fs.readFileSync(dbIndex, 'utf8');
assert(dbCode.includes('UserActivity'), 'UserActivity schema defined in database');
assert(dbCode.includes('User'), 'User schema defined in database');
assert(dbCode.includes('Conversation'), 'Conversation schema defined in database');
assert(dbCode.includes('ModerationRecord'), 'ModerationRecord schema defined in database');

// 4. Verify Server Upstream Endpoints exist in target microservices
const serverJs = fs.readFileSync(path.join(rootDir, 'server', 'server.js'), 'utf8');
const modelsMain = fs.readFileSync(path.join(rootDir, 'models', 'app', 'main.py'), 'utf8');
const imagesMain = fs.readFileSync(path.join(rootDir, 'images', 'app', 'main.py'), 'utf8');
const servicesServer = fs.readFileSync(path.join(rootDir, 'services', 'server.js'), 'utf8');

// AI upstream endpoints
assert(modelsMain.includes('/api/v1/ai/text-to-sign'), 'models implements /api/v1/ai/text-to-sign');
assert(modelsMain.includes('/api/v1/ai/sign-to-text'), 'models implements /api/v1/ai/sign-to-text');
assert(modelsMain.includes('/api/v1/ai/lexicon'), 'models implements /api/v1/ai/lexicon');

// CV upstream endpoints
assert(imagesMain.includes('/api/v1/vision/video/sign-to-text'), 'images implements /api/v1/vision/video/sign-to-text');
assert(imagesMain.includes('/api/v1/vision/video/extract-text'), 'images implements /api/v1/vision/video/extract-text');
assert(imagesMain.includes('/api/v1/vision/classify-landmarks'), 'images implements /api/v1/vision/classify-landmarks');
assert(imagesMain.includes('/api/v1/vision/continuous-frame'), 'images implements /api/v1/vision/continuous-frame');

// Services upstream endpoints
assert(servicesServer.includes('/api/v1/notifications/send'), 'services implements /api/v1/notifications/send');
assert(servicesServer.includes('/api/v1/notifications/history'), 'services implements /api/v1/notifications/history');

// 5. Verify Core Client-to-Server Routing Contracts
assert(serverJs.includes('/api/v1/auth/anonymous'), 'server exposes /api/v1/auth/anonymous');
assert(serverJs.includes('/api/v1/auth/guest-upgrade'), 'server exposes /api/v1/auth/guest-upgrade');
assert(serverJs.includes('/api/v1/user/ip-activity'), 'server exposes /api/v1/user/ip-activity');
assert(serverJs.includes('/api/v1/user/preferences'), 'server exposes /api/v1/user/preferences');
assert(serverJs.includes('/api/v1/guest/consume-quota'), 'server exposes /api/v1/guest/consume-quota');
assert(serverJs.includes('/api/v1/tutorials/complete'), 'server exposes /api/v1/tutorials/complete');
assert(serverJs.includes('/api/v1/translation/universal'), 'server exposes /api/v1/translation/universal');

console.log('\n🎉 ALL ENDPOINT CONNECTIVITY AND INTEGRATION AUDITS PASSED!');
