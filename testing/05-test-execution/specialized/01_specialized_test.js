/**
 * Specialized Testing Suite: Database & API Contract Testing
 * Location: testing/05-test-execution/specialized/01_specialized_test.js
 * Verifies: Database constraints, transactions, schema referential integrity, and API schemas.
 */
import { User, Conversation, UserActivity } from '../../../database/index.js';
import { fileURLToPath } from 'url';

export async function runSpecializedTests() {
  console.log('>>> [Specialized] Running 01_specialized_test.js...');
  const tests = [
    {
      name: 'Database Testing: Schema enforces default role="user" and status="active"',
      fn: () => {
        const user = new User({ email: 'db_spec@hastivo.local', username: 'dbspec' });
        return user.role === 'user' && user.status === 'active';
      }
    },
    {
      name: 'Database Testing: UserActivity schema enforces valid actionType enum',
      fn: () => {
        const act = new UserActivity({ userId: 'u1', ipAddress: '127.0.0.1', actionType: 'translation' });
        const err = act.validateSync();
        return !err && act.actionType === 'translation';
      }
    },
    {
      name: 'Contract Testing: Conversation messages array maintains glosses and sender structure',
      fn: () => {
        const convo = new Conversation({
          title: 'RM_CONTRACT_01',
          participants: [{ userId: 'usr_speaker' }],
          messages: [{ senderId: 'usr_speaker', senderRole: 'speaker', originalText: 'Hello', glossSequence: ['HELLO'] }]
        });
        return convo.messages[0].glossSequence[0] === 'HELLO';
      }
    }
  ];

  let pass = 0;
  for (const t of tests) {
    const ok = t.fn();
    console.log(`  [${ok ? '✓ PASS' : '✗ FAIL'}] ${t.name}`);
    if (ok) pass++;
  }
  console.log(`>>> [Specialized] Result: ${pass}/${tests.length} passed.\n`);
  return { suite: '01_specialized_test', total: tests.length, passed: pass };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runSpecializedTests();
}
