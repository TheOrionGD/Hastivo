/**
 * Structural & White-Box Testing Suite (STLC Phase 5)
 * Location: testing/05-test-execution/structural/01_white_box_test.js
 * Verifies: Statement coverage, branch coverage, condition coverage, dead-code identification.
 */
import { analyzePostSentiment } from '../../../server/sentimentModerationService.js';
import { fileURLToPath } from 'url';

export async function runStructuralWhiteBoxTests() {
  console.log('>>> [Structural] Running 01_white_box_test.js...');
  const tests = [
    {
      name: 'Branch Coverage: Negative branch triggered by harsh keywords',
      fn: async () => {
        const res = await analyzePostSentiment('trash idiot');
        return res.allowPost === false && res.score === -1;
      }
    },
    {
      name: 'Branch Coverage: Positive branch triggered by friendly keywords',
      fn: async () => {
        const res = await analyzePostSentiment('great awesome job');
        return res.allowPost === true && res.score === 1;
      }
    },
    {
      name: 'Branch Coverage: Neutral branch triggered when no polar keywords match',
      fn: async () => {
        const res = await analyzePostSentiment('The train arrives at five.');
        return res.allowPost === true && res.score === 0 && res.sentiment === 'neutral';
      }
    },
    {
      name: 'Condition Coverage: Empty text boundary condition check',
      fn: async () => {
        const res = await analyzePostSentiment('   ');
        return res.allowPost === false;
      }
    },
    {
      name: 'Exception Path Coverage: Null or undefined text input handled gracefully',
      fn: async () => {
        const res = await analyzePostSentiment(null);
        return typeof res.allowPost === 'boolean';
      }
    }
  ];

  let pass = 0;
  for (const t of tests) {
    const ok = await t.fn();
    console.log(`  [${ok ? '✓ PASS' : '✗ FAIL'}] ${t.name}`);
    if (ok) pass++;
  }
  console.log(`>>> [Structural White-Box] Result: ${pass}/${tests.length} passed.\n`);
  return { suite: '01_white_box_test', total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runStructuralWhiteBoxTests();
}
