/**
 * Unit Test: Database Schemas & Constraints
 * Tests: Mongoose models, field validation, default values, required fields
 */
import { User, UserActivity } from '../../../database/index.js';
import { fileURLToPath } from 'url';

export async function runDatabaseSchemaTests() {
  const results = [];
  function assert(testId, name, condition, details = '') {
    results.push({ testId, name, passed: Boolean(condition), details });
  }

  try {
    // 1. User schema validation: Missing required email
    const invalidUser = new User({ username: 'testuser_no_email' });
    let validationErr = invalidUser.validateSync();
    assert('TC-DB-01', 'User model rejects missing email',
      validationErr && validationErr.errors && validationErr.errors.email,
      'Email required validation triggered');

    // 2. User schema valid defaults
    const validUser = new User({
      email: 'valid_test_user@hastivo.local',
      username: 'validuser2026',
      password: 'hashed_pw_placeholder'
    });
    assert('TC-DB-02', 'User model assigns default role and status',
      validUser.role === 'user' && validUser.status === 'active' && Array.isArray(validUser.fcmTokens),
      `Role: ${validUser.role}, status: ${validUser.status}`);

    // 3. UserActivity schema validation
    const activity = new UserActivity({
      userId: 'usr_mock_123',
      ipAddress: '127.0.0.1',
      actionType: 'login'
    });
    const actErr = activity.validateSync();
    assert('TC-DB-03', 'UserActivity records valid actionType and defaults',
      !actErr && activity.actionType === 'login' && activity.isAnonymous === false,
      `actionType: ${activity.actionType}, isAnonymous: ${activity.isAnonymous}`);

  } catch (err) {
    results.push({ testId: 'TC-DB-ERR', name: 'Database Schema Test Error', passed: false, details: err.message });
  }

  return results;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runDatabaseSchemaTests().then(res => {
    for (const r of res) {
      console.log(`[${r.passed ? '✓ PASS' : '✗ FAIL'}] ${r.testId}: ${r.name} — ${r.details}`);
    }
  });
}
