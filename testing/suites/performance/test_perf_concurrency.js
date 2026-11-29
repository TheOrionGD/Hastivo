/**
 * Performance & Concurrency Benchmark Suite
 * Measures: Burst concurrency response times, average latency, and throughput
 */
export async function runPerformanceTests(gatewayUrl = 'http://127.0.0.1:5000') {
  const results = [];
  function assert(testId, name, condition, details = '') {
    results.push({ testId, name, passed: Boolean(condition), details });
  }

  // 1. 50 Concurrent GET requests to Health endpoint
  try {
    const concurrentCount = 50;
    const startTime = Date.now();
    const requests = Array.from({ length: concurrentCount }).map(() =>
      fetch(`${gatewayUrl}/api/v1/health`).then(res => res.status)
    );
    const statuses = await Promise.all(requests);
    const duration = Date.now() - startTime;
    const avgLatency = (duration / concurrentCount).toFixed(2);
    const all200 = statuses.every(s => s === 200);

    assert('TC-PRF-01', 'Concurrency Benchmark: 50 Concurrent Health Requests',
      all200 && duration < 3000,
      `Total duration: ${duration}ms, Avg per req: ${avgLatency}ms, Success rate: 100%`);
  } catch (e) {
    assert('TC-PRF-01', 'Concurrency Benchmark', false, e.message);
  }

  // 2. 20 Concurrent POST requests to Sentiment Moderation
  try {
    const burstCount = 20;
    const startTime = Date.now();
    const requests = Array.from({ length: burstCount }).map((_, i) =>
      fetch(`${gatewayUrl}/api/v1/moderation/sentiment-check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: `Testing concurrent sentence payload number ${i} for performance profiling.` })
      }).then(res => res.status)
    );
    const statuses = await Promise.all(requests);
    const duration = Date.now() - startTime;
    const avgLatency = (duration / burstCount).toFixed(2);
    const successCount = statuses.filter(s => s === 200).length;

    assert('TC-PRF-02', 'Throughput Benchmark: 20 Burst Sentiment Checks',
      successCount >= 18 && duration < 5000,
      `Duration: ${duration}ms, Avg: ${avgLatency}ms, Successful: ${successCount}/${burstCount}`);
  } catch (e) {
    assert('TC-PRF-02', 'Throughput Benchmark', false, e.message);
  }

  return results;
}
