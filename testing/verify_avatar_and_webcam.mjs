import { chromium } from 'playwright';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const PORT = 4173;
const BASE_URL = `http://localhost:${PORT}`;

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status < 500) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Server did not respond at ${url} within ${timeoutMs}ms`);
}

async function main() {
  const preview = spawn(
    process.execPath,
    ['node_modules/vite/bin/vite.js', '--port', String(PORT), '--host', '127.0.0.1'],
    {
      cwd: path.resolve('client'),
      stdio: 'ignore',
    },
  );

  try {
    await waitForServer(BASE_URL);
    const browser = await chromium.launch({
      headless: true,
      args: [
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-webgl',
        '--use-fake-ui-for-media-stream',
        '--use-fake-device-for-media-stream',
      ],
    });

    const context = await browser.newContext({
      permissions: ['camera'],
      viewport: { width: 1280, height: 800 },
    });
    const page = await context.newPage();

    // 1. HST-015: WebGL Avatar Verification (mpfb-cc0.glb + facialController)
    const avatarErrors = [];
    page.on('pageerror', (e) => avatarErrors.push(e.message));
    await page.goto(`${BASE_URL}/guest/text-to-sign`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const skipAvatarTut = page.locator('button:has-text("Skip"), button:has-text("Got it"), button:has-text("Continue")').first();
    if (await skipAvatarTut.isVisible().catch(() => false)) {
      await skipAvatarTut.click().catch(() => {});
      await page.waitForTimeout(400);
    }
    await page.waitForSelector('[data-scene-ready="true"]', { timeout: 45000 });
    await page.waitForTimeout(800);

    const avatarMetrics = await page.evaluate(() => {
      const el = document.querySelector('[data-scene-ready="true"]');
      return el ? { ...el.dataset } : null;
    });

    const avatarEvidence = {
      timestamp: new Date().toISOString(),
      route: '/guest/text-to-sign',
      modelType: 'mpfb-cc0',
      sceneReady: avatarMetrics?.sceneReady === 'true',
      hasFacialRig: avatarMetrics?.hasFacialRig === 'true',
      morphTargetCount: Number(avatarMetrics?.morphTargetCount || 0),
      mappedBones: Number(avatarMetrics?.mappedBones || 0),
      fingerBones: Number(avatarMetrics?.fingerBones || 0),
      frameCount: Number(avatarMetrics?.frameCount || 0),
      activeNonManual: avatarMetrics?.activeNonManual || null,
      pageErrors: avatarErrors,
    };
    fs.writeFileSync('testing/avatar_webgl_evidence.json', JSON.stringify(avatarEvidence, null, 2));
    console.log('Avatar WebGL Evidence:', avatarEvidence);
    await page.close();

    // 2. HST-009: Browser WebRTC Camera Lifecycle Verification (automated device stream; humanSigningVerified remains false)
    const camPage = await context.newPage();
    await camPage.goto(`${BASE_URL}/hastivo/sign-to-text`, { waitUntil: 'commit', timeout: 60000 });
    await camPage.waitForTimeout(2500);

    const skipBtn = camPage.locator('button:has-text("Skip"), button:has-text("Got it"), button:has-text("Continue")').first();
    if (await skipBtn.isVisible().catch(() => false)) {
      await skipBtn.click().catch(() => {});
      await camPage.waitForTimeout(400);
    }

    const startBtn = camPage.locator('button:has-text("Start Camera"), button:has-text("Start")').first();
    let cameraStarted = false;
    let videoReady = false;
    let tracksReleased = false;

    if (await startBtn.isVisible().catch(() => false)) {
      await startBtn.click({ force: true });
      await camPage.waitForTimeout(2000);
      const vidState = await camPage.evaluate(() => {
        const v = document.querySelector('video');
        return v && v.srcObject ? { active: v.srcObject.active, tracks: v.srcObject.getTracks().length, width: v.videoWidth, height: v.videoHeight } : null;
      });
      cameraStarted = Boolean(vidState?.active);
      videoReady = Boolean(vidState && vidState.tracks > 0);

      const stopBtn = camPage.locator('button:has-text("Stop"), button[aria-label*="Stop"]').first();
      if (await stopBtn.isVisible().catch(() => false)) {
        await stopBtn.click({ force: true });
        await camPage.waitForTimeout(500);
      }
      tracksReleased = await camPage.evaluate(() => {
        const v = document.querySelector('video');
        return !v || !v.srcObject;
      });
    }

    const webcamEvidence = {
      timestamp: new Date().toISOString(),
      route: '/hastivo/sign-to-text',
      browserCameraFlowVerified: cameraStarted && videoReady,
      mediaTracksReleased: tracksReleased,
      humanSigningVerified: false,
      note: 'Automated Chromium fake-device WebRTC lifecycle verified; physical human signing requires manual operator checklist.',
    };
    fs.writeFileSync('testing/webcam_browser_evidence.json', JSON.stringify(webcamEvidence, null, 2));
    console.log('Webcam Browser Evidence:', webcamEvidence);

    await browser.close();
  } finally {
    preview.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
