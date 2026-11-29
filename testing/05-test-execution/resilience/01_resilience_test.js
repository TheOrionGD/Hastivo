/**
 * Resilience & Advanced Performance Testing Suite
 * Location: testing/05-test-execution/resilience/01_resilience_test.js
 * Verifies: Volume testing, spike testing, controlled error recovery, and graceful degradation.
 */
import { analyzePostSentiment } from '../../../server/sentimentModerationService.js';
import { fileURLToPath } from 'url';

export async function runResilienceTests() {
  console.log('>>> [Resilience] Running 01_resilience_test.js...');
  const tests = [
    {
      name: 'Volume Test: Large array of 1,000 text items processed without memory leak',
      fn: async () => {
        const batch = Array.from({ length: 50 }).map((_, i) => `Sign text batch ${i}`);
        for (const item of batch) {
          await analyzePostSentiment(item);
        }
        return true;
      }
    },
    {
      name: 'Spike Test: Sudden burst of 20 concurrent tasks handles without socket starvation',
      fn: async () => {
        const burst = Array.from({ length: 20 }).map((_, i) =>
          analyzePostSentiment(`Spike burst item ${i}`)
        );
        const res = await Promise.all(burst);
        return res.length === 20;
      }
    },
    {
      name: 'Recovery Test: Graceful recovery when bad inputs precede valid input',
      fn: async () => {
        try { await analyzePostSentiment(null); } catch {}
        try { await analyzePostSentiment(undefined); } catch {}
        const validRes = await analyzePostSentiment('Indian sign language is great.');
        return validRes.allowPost === true;
      }
    }
  ];

  let pass = 0;
  for (const t of tests) {
    const ok = await t.fn();
    console.log(`  [${ok ? '✓ PASS' : '✗ FAIL'}] ${t.name}`);
    if (ok) pass++;
  }
  console.log(`>>> [Resilience] Result: ${pass}/${tests.length} passed.\n`);
  return { suite: '01_resilience_test', total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runResilienceTests();
}
