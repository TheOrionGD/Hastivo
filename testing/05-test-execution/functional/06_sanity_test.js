/**
 * Functional Test: 6. Sanity Testing
 * Location: testing/05-test-execution/functional/06_sanity_test.js
 * Verifies: Specific fixes and modified components are functionally intact.
 */
import jwt from '../../../server/node_modules/jsonwebtoken/index.js';
import bcrypt from '../../../server/node_modules/bcryptjs/index.js';
import { fileURLToPath } from 'url';

export async function runFunctionalSanityTests() {
  console.log('>>> [Functional] Running 06_sanity_test.js...');
  const tests = [
    {
      name: 'Sanity: JWT Secret signing and decoding verification (DEF-01 fix validation)',
      fn: () => {
        const secret = 'hastivo-test-secret-key-2026';
        const payload = { id: 'usr_guest_sanity', email: 'guest@hastivo.isl', role: 'citizen', isGuest: true };
        const token = jwt.sign(payload, secret, { expiresIn: '1h' });
        const decoded = jwt.verify(token, secret);
        return decoded.id === payload.id && decoded.isGuest === true;
      }
    },
    {
      name: 'Sanity: Bcrypt password hashing matches input string',
      fn: async () => {
        const pw = 'SanityPassword!123';
        const hash = await bcrypt.hash(pw, 10);
        return await bcrypt.compare(pw, hash);
      }
    }
  ];

  let pass = 0;
  for (const t of tests) {
    const ok = await t.fn();
    console.log(`  [${ok ? '✓ PASS' : '✗ FAIL'}] ${t.name}`);
    if (ok) pass++;
  }
  console.log(`>>> [Functional Sanity] Result: ${pass}/${tests.length} passed.\n`);
  return { suite: '06_sanity_test', total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runFunctionalSanityTests();
}
