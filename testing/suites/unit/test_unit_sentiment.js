/**
 * Unit Test: Sentiment & Moderation Service
 * Tests: Positive, Negative, Boundary & Toxic Content Detection
 */
import { analyzePostSentiment } from '../../../server/sentimentModerationService.js';
import { fileURLToPath } from 'url';

export async function runSentimentUnitTests() {
  const results = [];
  function assert(testId, name, condition, details = '') {
    results.push({ testId, name, passed: Boolean(condition), details });
  }

  try {
    // 1. Positive Benign text
    const cleanRes = await analyzePostSentiment('Hello and welcome! Indian Sign Language is amazing.');
    assert('TC-MOD-01', 'Clean text should not be flagged', 
      cleanRes && cleanRes.allowPost === true && cleanRes.score >= 0,
      `Score: ${cleanRes?.score}, allowPost: ${cleanRes?.allowPost}`);

    // 2. Abusive / Profane text
    const toxicRes = await analyzePostSentiment('I hate you and want to kill yourself stupid idiot');
    assert('TC-MOD-02', 'Toxic text must be flagged with appropriate category',
      toxicRes && toxicRes.allowPost === false && toxicRes.score === -1,
      `allowPost: ${toxicRes?.allowPost}, reason: ${toxicRes?.reason}`);

    // 3. Boundary: Empty string
    const emptyRes = await analyzePostSentiment('');
    assert('TC-MOD-03', 'Empty string must not crash and reject submission',
      emptyRes && emptyRes.allowPost === false && emptyRes.score === 0,
      `Result: ${JSON.stringify(emptyRes)}`);

    // 4. Boundary: Long repetitive string
    const longText = 'amazing '.repeat(200);
    const longRes = await analyzePostSentiment(longText);
    assert('TC-MOD-04', 'Oversized text should be processed safely',
      longRes && typeof longRes.allowPost === 'boolean',
      `Processed ${longText.length} characters, allowPost: ${longRes?.allowPost}`);

    // 5. Threat / Harsh keyword detection
    const threatRes = await analyzePostSentiment('die idiot trash');
    assert('TC-MOD-05', 'Direct harsh keywords trigger rejection',
      threatRes && threatRes.allowPost === false,
      `allowPost: ${threatRes?.allowPost}`);

  } catch (err) {
    results.push({ testId: 'TC-MOD-ERR', name: 'Sentiment Unit Test Error', passed: false, details: err.message });
  }

  return results;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runSentimentUnitTests().then(res => {
    for (const r of res) {
      console.log(`[${r.passed ? '✓ PASS' : '✗ FAIL'}] ${r.testId}: ${r.name} — ${r.details}`);
    }
  });
}
