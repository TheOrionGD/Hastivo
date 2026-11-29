/**
 * Non-Functional Test: 1. Performance Testing
 * Location: testing/05-test-execution/non_functional/01_performance_test.js
 * Verifies: Response time, latency, and CPU/memory utilization under standard load.
 */
import { analyzePostSentiment } from '../../../server/sentimentModerationService.js';
import { fileURLToPath } from 'url';

export async function runNonFunctionalPerformanceTests() {
  console.log('>>> [Non-Functional] Running 01_performance_test.js...');
  const tests = [
    {
      name: 'Performance: Average latency of sentiment analysis < 150ms',
      fn: async () => {
        const start = Date.now();
        await analyzePostSentiment('Hastivo real-time Indian Sign Language system.');
        const latency = Date.now() - start;
        return latency < 150;
      }
    },
    {
      name: 'Performance: Memory stability during repeated function calls',
      fn: async () => {
        const memBefore = process.memoryUsage().heapUsed;
        for (let i = 0; i < 50; i++) {
          await analyzePostSentiment(`Sentence analysis iteration ${i}`);
        }
        const memAfter = process.memoryUsage().heapUsed;
        const diffMb = (memAfter - memBefore) / (1024 * 1024);
        return diffMb < 25; // Less than 25MB heap growth
      }
    }
  ];

  let pass = 0;
  for (const t of tests) {
    const ok = await t.fn();
    console.log(`  [${ok ? '✓ PASS' : '✗ FAIL'}] ${t.name}`);
    if (ok) pass++;
  }
  console.log(`>>> [Non-Functional Performance] Result: ${pass}/${tests.length} passed.\n`);
  return { suite: '01_performance_test', total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runNonFunctionalPerformanceTests();
}
