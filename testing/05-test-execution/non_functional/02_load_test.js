/**
 * Non-Functional Test: 2. Load Testing
 * Location: testing/05-test-execution/non_functional/02_load_test.js
 * Verifies: System behavior under simulated concurrent workloads.
 */
import { analyzePostSentiment } from '../../../server/sentimentModerationService.js';
import { fileURLToPath } from 'url';

export async function runNonFunctionalLoadTests() {
  console.log('>>> [Non-Functional] Running 02_load_test.js...');
  const tests = [
    {
      name: 'Load Test: 30 concurrent sentiment evaluations with zero error rate',
      fn: async () => {
        const tasks = Array.from({ length: 30 }).map((_, i) =>
          analyzePostSentiment(`Load simulation payload string ${i} for Hastivo.`)
        );
        const results = await Promise.all(tasks);
        return results.every(r => typeof r.allowPost === 'boolean');
      }
    }
  ];

  let pass = 0;
  for (const t of tests) {
    const ok = await t.fn();
    console.log(`  [${ok ? '✓ PASS' : '✗ FAIL'}] ${t.name}`);
    if (ok) pass++;
  }
  console.log(`>>> [Non-Functional Load] Result: ${pass}/${tests.length} passed.\n`);
  return { suite: '02_load_test', total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runNonFunctionalLoadTests();
}
