import assert from 'assert';
process.env.NODE_ENV = 'test';

const { app } = await import('../server/server.js');
const { findDuplicateRoutes } = await import('../server/src/utils/routeAudit.js');

const audit = findDuplicateRoutes(app);
console.log(`Total unique Express routes: ${audit.totalUniqueRoutes}`);
if (audit.duplicates.length > 0) {
  console.error('Duplicate routes detected:', audit.duplicates);
}
assert.strictEqual(audit.duplicates.length, 0, `Expected 0 duplicate routes, found: ${audit.duplicates.join(', ')}`);
console.log('[PASS] Zero duplicate routes in server/server.js');
process.exit(0);
