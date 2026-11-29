/**
 * Non-Functional Test: 3. Stress Testing
 * Location: testing/05-test-execution/non_functional/03_stress_test.js
 * Verifies: System resilience when pushed beyond normal operating limits.
 */
import { analyzePostSentiment } from '../../../server/sentimentModerationService.js';
import { fileURLToPath } from 'url';

export async function runNonFunctionalStressTests() {
  console.log('>>> [Non-Functional] Running 03_stress_test.js...');
  const tests = [
    {
      name: 'Stress Test: Extreme burst of 100 consecutive evaluations without failure',
      fn: async () => {
        let failures = 0;
        for (let i = 0; i < 100; i++) {
          try {
            await analyzePostSentiment(`Stress payload sequence ${i}`);
          } catch {
            failures++;
          }
        }
        return failures === 0;
      }
    }
  ];

  let pass = 0;
  for (const t of tests) {
    const ok = await t.fn();
    console.log(`  [${ok ? '✓ PASS' : '✗ FAIL'}] ${t.name}`);
    if (ok) pass++;
  }
  console.log(`>>> [Non-Functional Stress] Result: ${pass}/${tests.length} passed.\n`);
  return { suite: '03_stress_test', total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runNonFunctionalStressTests();
}
