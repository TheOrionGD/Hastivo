/**
 * Non-Functional Test: 5. Usability Testing
 * Location: testing/05-test-execution/non_functional/05_usability_test.js
 * Verifies: Error message clarity, interaction consistency, and actionable user feedback.
 */
import { analyzePostSentiment } from '../../../server/sentimentModerationService.js';
import { fileURLToPath } from 'url';

export async function runNonFunctionalUsabilityTests() {
  console.log('>>> [Non-Functional] Running 05_usability_test.js...');
  const tests = [
    {
      name: 'Usability: Clear and polite error message for empty input submission',
      fn: async () => {
        const res = await analyzePostSentiment('');
        return typeof res.reason === 'string' && res.reason.includes('Empty text cannot be submitted');
      }
    },
    {
      name: 'Usability: Clear and actionable explanation for toxic content flagging',
      fn: async () => {
        const res = await analyzePostSentiment('idiot');
        return typeof res.reason === 'string' && res.reason.includes('Flagged harsh/toxic expression');
      }
    }
  ];

  let pass = 0;
  for (const t of tests) {
    const ok = await t.fn();
    console.log(`  [${ok ? '✓ PASS' : '✗ FAIL'}] ${t.name}`);
    if (ok) pass++;
  }
  console.log(`>>> [Non-Functional Usability] Result: ${pass}/${tests.length} passed.\n`);
  return { suite: '05_usability_test', total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runNonFunctionalUsabilityTests();
}
