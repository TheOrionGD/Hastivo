/**
 * Dedicated Regression Suite Runner
 * Location: testing/05-test-execution/regression/run_regression_suite.js
 * Verifies: Stability across all core functional domains following bug fixes.
 */
import { analyzePostSentiment } from '../../../server/sentimentModerationService.js';
import { User, Conversation, UserActivity } from '../../../database/index.js';
import jwt from '../../../server/node_modules/jsonwebtoken/index.js';
import bcrypt from '../../../server/node_modules/bcryptjs/index.js';
import { fileURLToPath } from 'url';

export async function runFullRegressionSuite() {
  console.log('================================================================');
  console.log('  RUNNING COMPLETE DEDICATED REGRESSION TEST SUITE');
  console.log('================================================================\n');

  const tests = [
    {
      domain: 'Auth Regression',
      name: 'DEF-01 Verification: Signed JWT token decodes with role citizen and valid expiration',
      fn: () => {
        const secret = 'hastivo-secret-key-2026-production';
        const payload = { id: 'usr_guest_regression', email: 'guest@hastivo.isl', role: 'citizen', isGuest: true };
        const token = jwt.sign(payload, secret, { expiresIn: '24h' });
        const decoded = jwt.verify(token, secret);
        return decoded.id === payload.id && decoded.role === 'citizen';
      }
    },
    {
      domain: 'Auth Regression',
      name: 'Bcrypt password verification stability',
      fn: async () => {
        const hash = await bcrypt.hash('RegressionPassword@2026', 10);
        return await bcrypt.compare('RegressionPassword@2026', hash);
      }
    },
    {
      domain: 'Moderation Regression',
      name: 'Positive constructive text continues to be allowed post-fix',
      fn: async () => {
        const res = await analyzePostSentiment('Indian sign language platform is helpful, amazing, and fantastic.');
        return res.allowPost === true && res.score === 1;
      }
    },
    {
      domain: 'Moderation Regression',
      name: 'Harsh keywords continue to be rejected post-fix',
      fn: async () => {
        const res = await analyzePostSentiment('die idiot trash');
        return res.allowPost === false && res.score === -1;
      }
    },
    {
      domain: 'Database Regression',
      name: 'User schema enforces active status and user role defaults',
      fn: () => {
        const u = new User({ email: 'regression_db@hastivo.local', username: 'reg_user' });
        return u.role === 'user' && u.status === 'active';
      }
    },
    {
      domain: 'Database Regression',
      name: 'Conversation schema supports multi-participant dialog sessions',
      fn: () => {
        const c = new Conversation({
          title: 'Regression Conversation',
          participants: [{ userId: 'u1', role: 'speaker' }, { userId: 'u2', role: 'signer' }],
          messages: [{ senderId: 'u1', senderRole: 'speaker', originalText: 'Hello', glossSequence: ['HELLO'] }]
        });
        return c.participants.length === 2 && c.messages[0].originalText === 'Hello';
      }
    }
  ];

  let pass = 0;
  for (const t of tests) {
    try {
      const ok = await t.fn();
      console.log(`  [${ok ? '✓ PASS' : '✗ FAIL'}] [${t.domain}] ${t.name}`);
      if (ok) pass++;
    } catch (e) {
      console.log(`  [✗ FAIL] [${t.domain}] ${t.name}: ${e.message}`);
    }
  }

  console.log('\n================================================================');
  console.log(`  REGRESSION RESULTS: Total: ${tests.length} | Passed: ${pass} | Failed: ${tests.length - pass} | Pass Rate: ${((pass/tests.length)*100).toFixed(1)}%`);
  console.log('================================================================\n');

  return { total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runFullRegressionSuite();
}
