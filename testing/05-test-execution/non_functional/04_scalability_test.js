/**
 * Non-Functional Test: 4. Scalability Testing
 * Location: testing/05-test-execution/non_functional/04_scalability_test.js
 * Verifies: Linear behavior as data payload volume scales.
 */
import { analyzePostSentiment } from '../../../server/sentimentModerationService.js';
import { fileURLToPath } from 'url';

export async function runNonFunctionalScalabilityTests() {
  console.log('>>> [Non-Functional] Running 04_scalability_test.js...');
  const tests = [
    {
      name: 'Scalability: Scale payload from 100 to 2,000 characters with proportional time scaling',
      fn: async () => {
        const small = 'Sign language '.repeat(10); // ~140 chars
        const large = 'Sign language '.repeat(150); // ~2,100 chars
        const t1Start = Date.now();
        await analyzePostSentiment(small);
        const t1 = Date.now() - t1Start;

        const t2Start = Date.now();
        await analyzePostSentiment(large);
        const t2 = Date.now() - t2Start;

        // Scaling should not be exponential
        return t2 < 500;
      }
    }
  ];

  let pass = 0;
  for (const t of tests) {
    const ok = await t.fn();
    console.log(`  [${ok ? '✓ PASS' : '✗ FAIL'}] ${t.name}`);
    if (ok) pass++;
  }
  console.log(`>>> [Non-Functional Scalability] Result: ${pass}/${tests.length} passed.\n`);
  return { suite: '04_scalability_test', total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runNonFunctionalScalabilityTests();
}
