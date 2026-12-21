import { chromium } from 'playwright';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:8081';

async function run() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  // 1. Guest Translation Interactive Journey
  await page.goto(`${BASE_URL}/guest/translate`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(500);
  const textarea = page.locator('textarea').first();
  await textarea.fill('Hello friend, welcome to Hastivo');
  const translateBtn = page.getByRole('button', { name: 'Translate' });
  const box = await translateBtn.boundingBox();
  console.log('Translate button boundingBox:', box);
  await translateBtn.click();
  await page.waitForTimeout(1200);
  const translateText = await page.evaluate(() => document.body.innerText);
  const translateOk = translateText.includes('HELLO') || translateText.includes('WELCOME') || translateText.includes('FRIEND');
  console.log('Guest Translation Journey:', translateOk ? 'PASS' : 'FAIL');

  // 2. Auth Form Validation Journey
  await page.goto(`${BASE_URL}/auth`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(400);
  const authHasForm = await page.locator('form, input[type="email"], input[type="password"]').count();
  console.log('Auth Form Elements:', authHasForm);

  // 3. System Status Page Journey
  await page.goto(`${BASE_URL}/system-status`, { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(500);
  const statusText = await page.evaluate(() => document.body.innerText);
  console.log('System Status rendered:', statusText.length > 50);

  await browser.close();
  process.exit(translateOk && authHasForm > 0 ? 0 : 1);
}

run();
