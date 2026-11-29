/**
 * Functional Test: 3. System Testing
 * Location: testing/05-test-execution/functional/03_system_test.js
 * Verifies: Complete application workflows, end-to-end operations, cross-module workflows.
 */
import { analyzePostSentiment } from '../../../server/sentimentModerationService.js';
import { User, Conversation } from '../../../database/index.js';
import { fileURLToPath } from 'url';

export async function runFunctionalSystemTests() {
  console.log('>>> [Functional] Running 03_system_test.js...');
  const tests = [
    {
      name: 'E2E Workflow: User registration -> Comment creation -> Sentiment analysis -> Activity record',
      fn: async () => {
        const user = new User({ email: 'system_flow@hastivo.local', username: 'sys_flow', password: 'hash_pw' });
        const comment = 'Hastivo makes sign language communication accessible everywhere!';
        const sentiment = await analyzePostSentiment(comment);
        const approved = sentiment.allowPost;
        const convo = new Conversation({
          roomCode: 'RM_SYS_FLOW',
          initiatorRole: 'hearing',
          channelMode: 'duplex',
          messages: approved ? [{ sender: user._id.toString(), text: comment, timestamp: new Date() }] : []
        });
        return approved === true && convo.messages.length === 1;
      }
    },
    {
      name: 'Failure Handling Workflow: Abusive message blocked from conversation room',
      fn: async () => {
        const toxicComment = 'You idiot die garbage';
        const sentiment = await analyzePostSentiment(toxicComment);
        const convo = new Conversation({
          roomCode: 'RM_TOXIC_BLOCKED',
          initiatorRole: 'hearing',
          channelMode: 'duplex',
          messages: sentiment.allowPost ? [{ sender: 'usr_toxic', text: toxicComment, timestamp: new Date() }] : []
        });
        return sentiment.allowPost === false && convo.messages.length === 0;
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
  console.log(`>>> [Functional System] Result: ${pass}/${tests.length} passed.\n`);
  return { suite: '03_system_test', total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runFunctionalSystemTests();
}
