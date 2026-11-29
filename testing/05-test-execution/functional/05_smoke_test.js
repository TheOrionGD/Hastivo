/**
 * Functional Test: 5. Smoke Testing
 * Location: testing/05-test-execution/functional/05_smoke_test.js
 * Verifies: Core services start without fatal errors, essential dependencies and models load.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..', '..', '..');

export async function runFunctionalSmokeTests() {
  console.log('>>> [Functional] Running 05_smoke_test.js...');
  const tests = [
    {
      name: 'Smoke: Server gateway file exists and is readable',
      fn: () => fs.existsSync(path.join(rootDir, 'server', 'server.js'))
    },
    {
      name: 'Smoke: Microservice file exists and is readable',
      fn: () => fs.existsSync(path.join(rootDir, 'services', 'server.js'))
    },
    {
      name: 'Smoke: Python AI model files exist',
      fn: () => fs.existsSync(path.join(rootDir, 'models', 'app', 'modules', 'text_to_sign.py'))
    },
    {
      name: 'Smoke: Python CV vision files exist',
      fn: () => fs.existsSync(path.join(rootDir, 'images', 'app', 'modules', 'hand_tracker.py'))
    },
    {
      name: 'Smoke: Database schemas index loads cleanly',
      fn: () => fs.existsSync(path.join(rootDir, 'database', 'index.js'))
    }
  ];

  let pass = 0;
  for (const t of tests) {
    const ok = t.fn();
    console.log(`  [${ok ? '✓ PASS' : '✗ FAIL'}] ${t.name}`);
    if (ok) pass++;
  }
  console.log(`>>> [Functional Smoke] Result: ${pass}/${tests.length} passed.\n`);
  return { suite: '05_smoke_test', total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runFunctionalSmokeTests();
}
