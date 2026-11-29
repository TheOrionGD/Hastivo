/**
 * Master STLC Test Orchestrator - Full Real Test Suite
 * Location: testing/run_all_new_tests.js
 * 
 * Executes all tests across STLC folders:
 * 1. Unit Tests (Sentiment, Auth, Database Schemas)
 * 2. Positive Tests (Happy paths, end-to-end user workflows)
 * 3. Negative Tests (Missing tokens, bad passwords, 400/401/404 handling)
 * 4. Boundary Tests (Empty strings, massive payloads, Unicode & special chars)
 * 5. Integration Tests (Gateway & Microservice, Admin restrictions, Reviews)
 * 6. Security Tests (SAST secret scans, NoSQL injection, XSS defense)
 * 7. WebSocket Duplex Hub Tests (Speech & Sign rooms, broadcast events)
 * 8. Performance Tests (Rapid concurrent requests, sentiment throughput)
 */
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

// Unit suites
import { runSentimentUnitTests } from './suites/unit/test_unit_sentiment.js';
import { runAuthSecurityUnitTests } from './suites/unit/test_unit_auth_security.js';
import { runDatabaseSchemaTests } from './suites/unit/test_unit_database_schema.js';

// STLC Category suites in 03-test-case-development
import { runPositiveTests } from './03-test-case-development/positive/test_positive_workflows.js';
import { runNegativeTests } from './03-test-case-development/negative/test_negative_workflows.js';
import { runBoundaryTests } from './03-test-case-development/boundary/test_boundary_workflows.js';
import { runIntegrationTests } from './03-test-case-development/integration/test_integration_workflows.js';
import { runSecurityTests } from './03-test-case-development/security/test_security_workflows.js';
import { runPerformanceWorkflows } from './03-test-case-development/performance/test_performance_workflows.js';

// Core protocol suites
import { runApiIntegrationTests } from './suites/api_integration/test_api_gateway.js';
import { runWebSocketDuplexTests } from './suites/websocket/test_ws_duplex.js';
import { runSastSecurityTests } from './suites/security_sast/test_sast_security.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

async function waitForHttp(url, timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status === 200) return true;
    } catch {}
    await new Promise(r => setTimeout(r, 400));
  }
  return false;
}

async function main() {
  console.log('================================================================');
  console.log('  HASTIVO PLATFORM — MASTER STLC REAL TEST ORCHESTRATOR');
  console.log('================================================================\n');

  const allResults = [];
  const startTime = Date.now();

  async function recordSuite(suiteName, runnerFn, ...args) {
    console.log(`>>> Executing Suite: ${suiteName}...`);
    try {
      const suiteResults = await runnerFn(...args);
      for (const res of suiteResults) {
        const symbol = res.passed ? '✓ PASS' : '✗ FAIL';
        const testId = res.testId || res.id || 'TC';
        console.log(`  [${symbol}] ${testId}: ${res.name} — ${res.details}`);
        allResults.push({ ...res, testId, suite: suiteName });
      }
    } catch (err) {
      console.error(`  [!] Suite ${suiteName} encountered unexpected error: ${err.message}`);
      allResults.push({ testId: 'ERR-' + suiteName, name: suiteName, passed: false, details: err.message, suite: suiteName });
    }
    console.log('');
  }

  // 1. In-process Unit Tests
  await recordSuite('Unit - Sentiment Moderation', runSentimentUnitTests);
  await recordSuite('Unit - Auth & Security Logic', runAuthSecurityUnitTests);
  await recordSuite('Unit - Database Schemas', runDatabaseSchemaTests);

  // 2. Static Security Audit (SAST)
  await recordSuite('Security - Defensive SAST', runSastSecurityTests, rootDir);

  // 3. Launch Gateway (:5000) and Microservice (:5002) for Live Network Testing
  console.log('>>> Initializing Test Services (Gateway :5000, Microservice :5002)...');
  const gatewayProc = spawn(process.execPath, [path.join(rootDir, 'server', 'server.js')], {
    cwd: path.join(rootDir, 'server'),
    stdio: 'ignore'
  });

  const microserviceProc = spawn(process.execPath, [path.join(rootDir, 'services', 'server.js')], {
    cwd: path.join(rootDir, 'services'),
    stdio: 'ignore'
  });

  try {
    const gatewayReady = await waitForHttp('http://127.0.0.1:5000/api/v1/health');
    const microReady = await waitForHttp('http://127.0.0.1:5002/health');
    console.log(`  Gateway Ready: ${gatewayReady ? 'YES' : 'NO'} | Microservice Ready: ${microReady ? 'YES' : 'NO'}\n`);

    // 4. Detailed STLC Category Workflows
    await recordSuite('STLC Category: Positive (Happy Paths)', runPositiveTests);
    await recordSuite('STLC Category: Negative (Error Handling)', runNegativeTests);
    await recordSuite('STLC Category: Boundary Value Analysis', runBoundaryTests);
    await recordSuite('STLC Category: Integration (Cross-Module)', runIntegrationTests);
    await recordSuite('STLC Category: Security (Injection & Defense)', runSecurityTests);
    await recordSuite('STLC Category: Performance (Load & Latency)', runPerformanceWorkflows);

    // 5. Core API & Realtime Protocols
    await recordSuite('API Integration - Core Endpoints', runApiIntegrationTests);
    await recordSuite('WebSocket - Realtime Duplex Hub', runWebSocketDuplexTests);

  } finally {
    console.log('>>> Tearing down test background services...');
    gatewayProc.kill();
    microserviceProc.kill();
  }

  const duration = Date.now() - startTime;
  const total = allResults.length;
  const passed = allResults.filter(r => r.passed).length;
  const failed = total - passed;
  const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : 0;

  console.log('================================================================');
  console.log(`  EXECUTION SUMMARY: Total: ${total} | Passed: ${passed} | Failed: ${failed} | Pass Rate: ${passRate}%`);
  console.log(`  Total Execution Time: ${(duration / 1000).toFixed(2)}s`);
  console.log('================================================================\n');

  return { total, passed, failed, passRate, results: allResults };
}

main().catch(console.error);
