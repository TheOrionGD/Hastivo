import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:8081';

const ALL_ROUTES = [
  '/',
  '/auth',
  '/register',
  '/anonymous',
  '/forgot-password',
  '/reset-password',
  '/verify-account',
  '/upgrade-account',
  '/get-started',
  '/ai-chat',
  '/community',
  '/community/invitations/inv_demo_1',
  '/reviews',
  '/learn/isl',
  '/profile/language-journey',
  '/contact',
  '/feedback',
  '/help-faq',
  '/report-bug',
  '/support',
  '/release-notes',
  '/system-status',
  '/privacy',
  '/terms',
  '/cookie-policy',
  '/security',
  '/error',
  '/loading',
  '/maintenance',
  '/network-error',
  '/session-expired',
  '/success',
  '/unauthorized',
  '/404-nonexistent-route',
  '/guest/ai-assistant',
  '/guest/community',
  '/guest/dashboard',
  '/guest/explorer',
  '/guest/profile',
  '/guest/reviews',
  '/guest/sign-to-text',
  '/guest/text-to-sign',
  '/guest/translate',
  '/hastivo/activity',
  '/hastivo/ai',
  '/hastivo/avatar',
  '/hastivo/community',
  '/hastivo/companion',
  '/hastivo/conversation',
  '/hastivo/dashboard',
  '/hastivo/explorer',
  '/hastivo/history',
  '/hastivo/notifications',
  '/hastivo/privacy',
  '/hastivo/profile',
  '/hastivo/reviews',
  '/hastivo/saved',
  '/hastivo/settings',
  '/hastivo/sign-to-text',
  '/hastivo/speech',
  '/hastivo/text-to-sign',
  '/hastivo/translation',
  '/hastivo/video-studio',
  '/hastivo/xp',
  '/admin/ai-config',
  '/admin/announcements',
  '/admin/anonymous-lookup',
  '/admin/audit',
  '/admin/backend-health',
  '/admin/categories',
  '/admin/dashboard',
  '/admin/moderation-queue',
  '/admin/system-settings',
  '/admin/users',
  '/research/accessibility',
  '/research/architecture',
  '/research/corpus',
  '/research/grammar',
];

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // Warm up Vite dev server / SSR bundle before timing individual routes
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});

  const results = [];
  let passedCount = 0;
  let failedCount = 0;

  for (const route of ALL_ROUTES) {
    const pageErrors = [];
    const consoleErrors = [];
    const onPageError = (err) => pageErrors.push(err.message);
    const onConsole = (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    };
    page.on('pageerror', onPageError);
    page.on('console', onConsole);

    try {
      const resp = await page.goto(`${BASE_URL}${route}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForTimeout(300);
      const bodyTextLen = await page.evaluate(() => (document.body?.innerText || '').trim().length);
      const status = resp ? resp.status() : 0;
      const ok = status < 500 && pageErrors.length === 0 && bodyTextLen > 0;
      if (ok) passedCount += 1;
      else failedCount += 1;
      results.push({
        route,
        httpStatus: status,
        bodyTextLen,
        pageErrors,
        consoleErrorCount: consoleErrors.length,
        passed: ok,
      });
    } catch (err) {
      failedCount += 1;
      results.push({
        route,
        httpStatus: 0,
        bodyTextLen: 0,
        pageErrors: [err.message],
        consoleErrorCount: consoleErrors.length,
        passed: false,
      });
    } finally {
      page.off('pageerror', onPageError);
      page.off('console', onConsole);
    }
  }

  // Interactive E2E Journey 1: Guest Translation
  let translationJourney = { passed: false, details: '' };
  try {
    await page.goto(`${BASE_URL}/guest/translate`, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(600);
    const textarea = page.locator('textarea').first();
    await textarea.scrollIntoViewIfNeeded();
    await textarea.fill('Hello friend, welcome to Hastivo', { force: true });
    const translateBtn = page.getByRole('button', { name: 'Translate' });
    await translateBtn.scrollIntoViewIfNeeded();
    await translateBtn.click({ force: true });
    await page.waitForTimeout(1200);
    const content = await page.evaluate(() => document.body.innerText);
    translationJourney = {
      passed: content.includes('HELLO') || content.includes('WELCOME') || content.includes('FRIEND'),
      details: 'Submitted text and verified ISL gloss output in DOM',
    };
  } catch (err) {
    translationJourney = { passed: false, details: err.message };
  }

  // Interactive E2E Journey 2: Mobile Viewport Check (390x844)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded', timeout: 15000 });
  await page.waitForTimeout(400);
  const mobileOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth + 4
  );

  await browser.close();

  const summary = {
    totalRoutesTested: ALL_ROUTES.length,
    passedRoutes: passedCount,
    failedRoutes: failedCount,
    translationJourney,
    mobileNoHorizontalOverflow: !mobileOverflow,
    failedDetails: results.filter((r) => !r.passed),
  };

  const outPath = path.resolve('P:/Hastivo/testing/e2e_all_routes_report.json');
  fs.writeFileSync(outPath, JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
  process.exit(failedCount > 0 || !translationJourney.passed ? 1 : 0);
}

run();
