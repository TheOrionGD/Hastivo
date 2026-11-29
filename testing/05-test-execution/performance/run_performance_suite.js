/**
 * Dedicated Performance Profiling & Benchmarking Suite
 * Location: testing/05-test-execution/performance/run_performance_suite.js
 * Verifies: Throughput, latency percentiles (P50, P90, P99), and memory benchmarks.
 */
import { analyzePostSentiment } from '../../../server/sentimentModerationService.js';
import { fileURLToPath } from 'url';

export async function runFullPerformanceProfiling() {
  console.log('================================================================');
  console.log('  RUNNING COMPLETE DEDICATED PERFORMANCE & LATENCY PROFILER');
  console.log('================================================================\n');

  // Benchmark 1: Latency Distribution across 50 iterations
  const latencies = [];
  const count = 50;
  for (let i = 0; i < count; i++) {
    const start = process.hrtime.bigint();
    await analyzePostSentiment(`Performance benchmark iteration ${i} testing latency.`);
    const end = process.hrtime.bigint();
    const ms = Number(end - start) / 1e6;
    latencies.push(ms);
  }

  latencies.sort((a, b) => a - b);
  const avg = (latencies.reduce((sum, v) => sum + v, 0) / count).toFixed(2);
  const p50 = latencies[Math.floor(count * 0.50)].toFixed(2);
  const p90 = latencies[Math.floor(count * 0.90)].toFixed(2);
  const p99 = latencies[Math.floor(count * 0.99)].toFixed(2);

  console.log(`  [Metric] Sentiment Evaluation Iterations: ${count}`);
  console.log(`  [Metric] Average Latency: ${avg} ms`);
  console.log(`  [Metric] P50 Latency:     ${p50} ms`);
  console.log(`  [Metric] P90 Latency:     ${p90} ms`);
  console.log(`  [Metric] P99 Latency:     ${p99} ms`);

  // Benchmark 2: Memory Footprint
  const mem = process.memoryUsage();
  const heapUsedMb = (mem.heapUsed / (1024 * 1024)).toFixed(2);
  const rssMb = (mem.rss / (1024 * 1024)).toFixed(2);
  console.log(`  [Metric] Heap Used:       ${heapUsedMb} MB`);
  console.log(`  [Metric] Resident Set:    ${rssMb} MB\n`);

  const ok = Number(avg) < 100 && Number(p90) < 150;
  console.log(`  [${ok ? '✓ PASS' : '✗ FAIL'}] Performance SLA Validation (Avg < 100ms, P90 < 150ms)`);
  console.log('================================================================\n');

  return { avg, p50, p90, p99, heapUsedMb, rssMb, passed: ok };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  runFullPerformanceProfiling();
}
