import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const BASE_URL = 'http://localhost:8080';
const SCREENSHOT_DIR = 'p:/Hastivo/screenshots';

if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function capture(page, name, urlPath) {
  const fullUrl = `${BASE_URL}${urlPath}`;
  console.log(`[CAPTURE] Taking screenshot of: ${name} (${fullUrl})`);
  try {
    await page.goto(fullUrl, { waitUntil: 'networkidle', timeout: 20000 });
  } catch (err) {
    try {
      await page.goto(fullUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
    } catch (e2) {
      console.warn(`Failed to navigate to ${fullUrl}:`, e2.message);
    }
  }
  // Brief pause for animations / css transitions to settle
  await page.waitForTimeout(1000);
  const outPath = path.join(SCREENSHOT_DIR, `${name}.png`);
  await page.screenshot({ path: outPath, fullPage: false });
  console.log(`[SAVED] -> ${outPath}`);
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });

  // 1. Common / Public Pages (Unauthenticated / Public)
  console.log('--- 1. CAPTURING COMMON & PUBLIC PAGES ---');
  const contextCommon = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pageCommon = await contextCommon.newPage();

  const commonRoutes = [
    { name: '01_common_landing_home', path: '/' },
    { name: '02_common_sign_in', path: '/auth' },
    { name: '03_common_register', path: '/register' },
    { name: '04_common_forgot_password', path: '/forgot-password' },
    { name: '05_common_get_started', path: '/get-started' },
    { name: '06_common_community', path: '/community' },
    { name: '07_common_learn_isl', path: '/learn/isl' },
    { name: '08_common_reviews', path: '/reviews' },
    { name: '09_common_system_status', path: '/system-status' },
    { name: '10_common_help_faq', path: '/help-faq' },
    { name: '11_common_privacy', path: '/privacy' },
    { name: '12_common_terms', path: '/terms' },
    { name: '13_common_security', path: '/security' },
    { name: '14_common_feedback', path: '/feedback' },
    { name: '15_common_report_bug', path: '/report-bug' },
    { name: '16_common_contact', path: '/contact' },
    { name: '17_common_support', path: '/support' },
    { name: '18_common_accessibility', path: '/accessibility' },
  ];

  for (const route of commonRoutes) {
    await capture(pageCommon, route.name, route.path);
  }
  await contextCommon.close();

  // 2. Guest User Session
  console.log('--- 2. CAPTURING GUEST PAGES ---');
  const contextGuest = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pageGuest = await contextGuest.newPage();

  // Initialize guest session via backend API
  const guestRes = await fetch('http://localhost:5000/api/v1/auth/anonymous', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  const guestData = await guestRes.json();
  console.log('Guest session acquired:', guestData.user?.displayName || 'Guest');

  await pageGuest.goto(BASE_URL);
  await pageGuest.evaluate((data) => {
    localStorage.setItem('hastivo_auth_token', data.token);
    localStorage.setItem('hastivo_auth_user', JSON.stringify(data.user));
  }, guestData);

  const guestRoutes = [
    { name: '20_guest_dashboard', path: '/guest/dashboard' },
    { name: '21_guest_ai_assistant', path: '/guest/ai-assistant' },
    { name: '22_guest_explorer', path: '/guest/explorer' },
    { name: '23_guest_translate', path: '/guest/translate' },
    { name: '24_guest_text_to_sign', path: '/guest/text-to-sign' },
    { name: '25_guest_sign_to_text', path: '/guest/sign-to-text' },
    { name: '26_guest_community', path: '/guest/community' },
    { name: '27_guest_reviews', path: '/guest/reviews' },
    { name: '28_guest_profile', path: '/guest/profile' },
  ];

  for (const route of guestRoutes) {
    await capture(pageGuest, route.name, route.path);
  }
  await contextGuest.close();

  // 3. Godfrey Hastivo User Session (Role: Admin / Full Feature Privileges)
  console.log('--- 3. CAPTURING HASTIVO USER & ADMIN PAGES (GODFREY) ---');
  const contextUser = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const pageUser = await contextUser.newPage();

  const userRes = await fetch('http://localhost:5000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'godfrey.prof@gmail.com', password: 'Alen@123' }),
  });
  const userData = await userRes.json();
  console.log('Godfrey session acquired:', userData.user?.displayName, 'Role:', userData.user?.role);

  await pageUser.goto(BASE_URL);
  await pageUser.evaluate((data) => {
    localStorage.setItem('hastivo_auth_token', data.token);
    localStorage.setItem('hastivo_auth_user', JSON.stringify(data.user));
  }, userData);

  // Hastivo User Pages
  const hastivoRoutes = [
    { name: '30_hastivo_dashboard', path: '/hastivo/dashboard' },
    { name: '31_hastivo_ai', path: '/hastivo/ai' },
    { name: '32_hastivo_text_to_sign', path: '/hastivo/text-to-sign' },
    { name: '33_hastivo_sign_to_text', path: '/hastivo/sign-to-text' },
    { name: '34_hastivo_translation', path: '/hastivo/translation' },
    { name: '35_hastivo_conversation', path: '/hastivo/conversation' },
    { name: '36_hastivo_video_studio', path: '/hastivo/video-studio' },
    { name: '37_hastivo_companion', path: '/hastivo/companion' },
    { name: '38_hastivo_avatar', path: '/hastivo/avatar' },
    { name: '39_hastivo_explorer', path: '/hastivo/explorer' },
    { name: '40_hastivo_community', path: '/hastivo/community' },
    { name: '41_hastivo_reviews', path: '/hastivo/reviews' },
    { name: '42_hastivo_activity', path: '/hastivo/activity' },
    { name: '43_hastivo_history', path: '/hastivo/history' },
    { name: '44_hastivo_saved', path: '/hastivo/saved' },
    { name: '45_hastivo_xp', path: '/hastivo/xp' },
    { name: '46_hastivo_profile', path: '/hastivo/profile' },
    { name: '47_hastivo_settings', path: '/hastivo/settings' },
    { name: '48_hastivo_privacy', path: '/hastivo/privacy' },
    { name: '49_hastivo_notifications', path: '/hastivo/notifications' },
  ];

  for (const route of hastivoRoutes) {
    await capture(pageUser, route.name, route.path);
  }

  // Admin Pages
  console.log('--- 4. CAPTURING ADMIN PAGES ---');
  const adminRoutes = [
    { name: '50_admin_dashboard', path: '/admin/dashboard' },
    { name: '51_admin_users', path: '/admin/users' },
    { name: '52_admin_ai_config', path: '/admin/ai-config' },
    { name: '53_admin_categories', path: '/admin/categories' },
    { name: '54_admin_moderation_queue', path: '/admin/moderation-queue' },
    { name: '55_admin_announcements', path: '/admin/announcements' },
    { name: '56_admin_audit', path: '/admin/audit' },
    { name: '57_admin_backend_health', path: '/admin/backend-health' },
    { name: '58_admin_anonymous_lookup', path: '/admin/anonymous-lookup' },
    { name: '59_admin_system_settings', path: '/admin/system-settings' },
  ];

  for (const route of adminRoutes) {
    await capture(pageUser, route.name, route.path);
  }

  await contextUser.close();
  await browser.close();
  console.log('--- ALL SCREENSHOTS COMPLETED SUCCESSFULLY ---');
}

main().catch((err) => {
  console.error('Fatal screenshot error:', err);
  process.exit(1);
});
