/**
 * Functional Test: 1. Unit Testing
 * Location: testing/05-test-execution/functional/01_unit_test.js
 * Verifies: Individual functions, classes, methods, business logic, validation logic, and error-handling paths.
 */
import { analyzePostSentiment } from '../../../server/sentimentModerationService.js';
import { User, UserActivity } from '../../../database/index.js';
import { fileURLToPath } from 'url';

export async function runFunctionalUnitTests() {
  console.log('>>> [Functional] Running 01_unit_test.js...');
  const tests = [
    {
      name: 'Business Logic: Positive sentiment scoring',
      fn: async () => {
        const res = await analyzePostSentiment('Hastivo assistive sign language is amazing and helpful!');
        return res.allowPost === true && res.score === 1;
      }
    },
    {
      name: 'Business Logic: Harsh keyword detection & rejection',
      fn: async () => {
        const res = await analyzePostSentiment('die idiot trash');
        return res.allowPost === false && res.score === -1;
      }
    },
    {
      name: 'Validation Logic: Empty string rejection',
      fn: async () => {
        const res = await analyzePostSentiment('');
        return res.allowPost === false && res.score === 0;
      }
    },
    {
      name: 'Data Model Schema: User requires valid email',
      fn: async () => {
        const invalid = new User({ username: 'missing_email_user' });
        const err = invalid.validateSync();
        return err && err.errors && err.errors.email;
      }
    },
    {
      name: 'Error Handling Path: Oversized text handled without exception',
      fn: async () => {
        const huge = 'helpful '.repeat(300);
        const res = await analyzePostSentiment(huge);
        return typeof res.allowPost === 'boolean';
      }
    }
  ];

  let pass = 0;
  for (const t of tests) {
    try {
      const ok = await t.fn();
      console.log(`  [${ok ? '✓ PASS' : '✗ FAIL'}] ${t.name}`);
      if (ok) pass++;
    } catch (e) {
      console.log(`  [✗ FAIL] ${t.name}: ${e.message}`);
    }
  }
  console.log(`>>> [Functional Unit] Result: ${pass}/${tests.length} passed.\n`);
  return { suite: '01_unit_test', total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runFunctionalUnitTests();
}
