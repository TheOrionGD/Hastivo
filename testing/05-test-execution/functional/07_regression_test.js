/**
 * Functional Test: 7. Regression Testing
 * Location: testing/05-test-execution/functional/07_regression_test.js
 * Verifies: Existing functionality remains stable following fixes across auth, moderation, and database.
 */
import { analyzePostSentiment } from '../../../server/sentimentModerationService.js';
import { User } from '../../../database/index.js';
import { fileURLToPath } from 'url';

export async function runFunctionalRegressionTests() {
  console.log('>>> [Functional] Running 07_regression_test.js...');
  const tests = [
    {
      name: 'Regression: Sentiment moderation continues to permit clean user reviews',
      fn: async () => {
        const res = await analyzePostSentiment('Indian sign language translation is fantastic and great.');
        return res.allowPost === true && res.score === 1;
      }
    },
    {
      name: 'Regression: Moderation continues to block toxic keywords after fixes',
      fn: async () => {
        const res = await analyzePostSentiment('die loser');
        return res.allowPost === false && res.score === -1;
      }
    },
    {
      name: 'Regression: User schema integrity preserved post-modifications',
      fn: () => {
        const user = new User({ email: 'regression@hastivo.local', username: 'regr_user' });
        return user.role === 'user' && user.status === 'active';
      }
    }
  ];

  let pass = 0;
  for (const t of tests) {
    const ok = await t.fn();
    console.log(`  [${ok ? '✓ PASS' : '✗ FAIL'}] ${t.name}`);
    if (ok) pass++;
  }
  console.log(`>>> [Functional Regression] Result: ${pass}/${tests.length} passed.\n`);
  return { suite: '07_regression_test', total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runFunctionalRegressionTests();
}
