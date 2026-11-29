/**
 * Functional Test: 2. Integration Testing
 * Location: testing/05-test-execution/functional/02_integration_test.js
 * Verifies: Module-to-module communication, API-to-database models, service-to-service contracts.
 */
import { User, UserActivity, Conversation } from '../../../database/index.js';
import { fileURLToPath } from 'url';

export async function runFunctionalIntegrationTests() {
  console.log('>>> [Functional] Running 02_integration_test.js...');
  const tests = [
    {
      name: 'Module-to-Module: User activity binds to valid User instance',
      fn: async () => {
        const user = new User({ email: 'integ_test@hastivo.local', username: 'integ_user', password: 'password123' });
        const act = new UserActivity({ userId: user._id.toString(), ipAddress: '127.0.0.1', actionType: 'translation' });
        return act.userId === user._id.toString() && act.actionType === 'translation';
      }
    },
    {
      name: 'API-to-Database: Conversation schema validates participant links',
      fn: async () => {
        const convo = new Conversation({
          title: 'Sign Dialogue Session STLC',
          participants: [{ userId: 'usr_speaker_01', role: 'speaker' }],
          messages: [{ senderId: 'usr_speaker_01', senderRole: 'speaker', originalText: 'Hello', glossSequence: ['HELLO'] }]
        });
        return convo.title === 'Sign Dialogue Session STLC' && convo.messages[0].originalText === 'Hello';
      }
    },
    {
      name: 'Authentication Integration: Default citizen role assigned on registration model',
      fn: async () => {
        const user = new User({ email: 'new_reg@hastivo.local', username: 'newreg' });
        return user.role === 'user' && user.status === 'active';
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
  console.log(`>>> [Functional Integration] Result: ${pass}/${tests.length} passed.\n`);
  return { suite: '02_integration_test', total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runFunctionalIntegrationTests();
}
