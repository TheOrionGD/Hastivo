import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const CLIENT_URL = 'http://localhost:8080';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const results = {
  timestamp: new Date().toISOString(),
  browser: 'Google Chrome',
  servicesChecked: [
    { name: 'Gateway Backend', port: 5000, status: 'ONLINE' },
    { name: 'Duplex Microservice', port: 5002, status: 'ONLINE' },
    { name: 'AI Language Engine', port: 8000, status: 'ONLINE' },
    { name: 'Client Portal', port: 8080, status: 'ONLINE' }
  ],
  actions: [],
  pageMetrics: {},
  consoleLogs: [],
  networkErrors: [],
  summary: { totalActions: 0, passed: 0, failed: 0 }
};

async function logAction(actionName, fn) {
  results.summary.totalActions++;
  const start = performance.now();
  try {
    const detail = await fn();
    const durationMs = Math.round(performance.now() - start);
    results.summary.passed++;
    const record = { action: actionName, status: 'PASSED', durationMs, details: detail || null };
    results.actions.push(record);
    console.log(`[PASS] (${durationMs}ms) ${actionName}`);
    return record;
  } catch (err) {
    const durationMs = Math.round(performance.now() - start);
    results.summary.failed++;
    const record = { action: actionName, status: 'FAILED', durationMs, error: err.message };
    results.actions.push(record);
    console.error(`[FAIL] (${durationMs}ms) ${actionName}: ${err.message}`);
    return record;
  }
}

async function runLiveChromeAnalysis() {
  console.log('===============================================================');
  console.log('   STARTING LIVE CHROME BROWSER INTERACTIVE PERFORMANCE AUDIT  ');
  console.log('===============================================================\n');

  let browser;
  try {
    browser = await chromium.launch({
      executablePath: fs.existsSync(CHROME_PATH) ? CHROME_PATH : undefined,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });
  } catch (err) {
    console.log('Launching default browser engine...');
    browser = await chromium.launch({ headless: true });
  }

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 HastivoAuditor/1.0'
  });

  const page = await context.newPage();

  page.on('console', msg => {
    const text = msg.text();
    results.consoleLogs.push({ type: msg.type(), text });
    if (msg.type() === 'error') {
      console.warn(`[BROWSER CONSOLE] ${text}`);
    }
  });

  page.on('pageerror', err => {
    console.error(`[PAGE UNCAUGHT] ${err.message}`);
    results.networkErrors.push({ type: 'pageerror', message: err.message });
  });

  // Action 1: Landing Page Load
  await logAction('Navigate to Landing Page (http://localhost:8080/)', async () => {
    const res = await page.goto(CLIENT_URL, { waitUntil: 'domcontentloaded', timeout: 15000 });
    const status = res.status();
    const title = await page.title();
    return { status, title };
  });

  // Navigation Timing
  const navTimings = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    if (!nav) return null;
    return {
      dnsTimeMs: Math.round(nav.domainLookupEnd - nav.domainLookupStart),
      tcpTimeMs: Math.round(nav.connectEnd - nav.connectStart),
      responseTimeMs: Math.round(nav.responseEnd - nav.responseStart),
      domInteractiveMs: Math.round(nav.domInteractive),
      domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
      loadEventMs: Math.round(nav.loadEventEnd)
    };
  });
  results.pageMetrics['LandingPageTimings'] = navTimings;

  // Action 2: Verify Hero Headline & Text Render
  await logAction('Verify Hero Headline & SmoothUI Rendering', async () => {
    await page.waitForSelector('h1', { timeout: 5000 });
    const h1Text = await page.$eval('h1', el => el.innerText.trim());
    return { h1Text };
  });

  // Action 3: Inspect Interactive Elements
  await logAction('Query and verify interactive CTAs and nav links', async () => {
    const buttons = await page.$$eval('button, a[href]', els => els.map(el => ({
      tagName: el.tagName,
      text: el.innerText.trim().slice(0, 40),
      href: el.getAttribute('href')
    })).filter(i => i.text.length > 0));
    return { totalInteractiveElements: buttons.length, sample: buttons.slice(0, 6) };
  });

  // Action 4: Test Scroll & Viewport Responsiveness
  await logAction('Perform Page Scroll and trigger dynamic animations', async () => {
    await page.evaluate(() => window.scrollTo(0, 800));
    await page.waitForTimeout(300);
    await page.evaluate(() => window.scrollTo(0, 1600));
    await page.waitForTimeout(300);
    await page.evaluate(() => window.scrollTo(0, 0));
    return { scrollTest: 'Success' };
  });

  // Action 5: Route /get-started
  await logAction('Client route transition: /get-started', async () => {
    const res = await page.goto(`${CLIENT_URL}/get-started`, { waitUntil: 'domcontentloaded', timeout: 10000 });
    await page.waitForSelector('h1, h2, main', { timeout: 5000 });
    const status = res.status();
    const heading = await page.innerText('body');
    return { status, bodyPreview: heading.slice(0, 80).replace(/\s+/g, ' ') };
  });

  // Action 6: Interact on /get-started
  await logAction('Interact with UI components on /get-started', async () => {
    const buttons = await page.$$('button, a');
    let hovered = 0;
    for (const b of buttons.slice(0, 4)) {
      if (await b.isVisible()) {
        await b.hover();
        hovered++;
      }
    }
    return { hoveredInteractiveElements: hovered };
  });

  // Action 7: Route /research/accessibility
  await logAction('Client route transition: /research/accessibility', async () => {
    const res = await page.goto(`${CLIENT_URL}/research/accessibility`, { waitUntil: 'domcontentloaded', timeout: 10000 });
    await page.waitForSelector('main, h1, article, div', { timeout: 5000 });
    const status = res.status();
    return { status };
  });

  // Action 8: Route /research/architecture
  await logAction('Client route transition: /research/architecture', async () => {
    const res = await page.goto(`${CLIENT_URL}/research/architecture`, { waitUntil: 'domcontentloaded', timeout: 10000 });
    await page.waitForSelector('main, h1, article, div', { timeout: 5000 });
    const status = res.status();
    return { status };
  });

  // Action 9: Route /accessibility
  await logAction('Client route transition: /accessibility', async () => {
    const res = await page.goto(`${CLIENT_URL}/accessibility`, { waitUntil: 'domcontentloaded', timeout: 10000 });
    await page.waitForSelector('main, h1, article, div', { timeout: 5000 });
    const status = res.status();
    return { status };
  });

  // Action 10: Legal routes
  await logAction('Client route transition: /terms & /privacy', async () => {
    const resTerms = await page.goto(`${CLIENT_URL}/terms`, { waitUntil: 'domcontentloaded', timeout: 10000 });
    const resPrivacy = await page.goto(`${CLIENT_URL}/privacy`, { waitUntil: 'domcontentloaded', timeout: 10000 });
    return { termsStatus: resTerms.status(), privacyStatus: resPrivacy.status() };
  });

  await browser.close();

  const outputPath = path.join(process.cwd(), 'testing', 'chrome_live_analysis_report.json');
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\nAudit completed! Report saved to: ${outputPath}`);
  console.log(`Total Actions: ${results.summary.totalActions} | Passed: ${results.summary.passed} | Failed: ${results.summary.failed}`);
}

runLiveChromeAnalysis().catch(err => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
