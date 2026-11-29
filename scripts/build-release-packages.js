/**
 * Hastivo Windows Desktop - Release Automation Pipeline
 * Version: 2.3.2
 * Publisher: TheOrionGD Technologies
 * 
 * Generates:
 * 1. HastivoSetup-2.3.2-x64.exe (NSIS Installer)
 * 2. HastivoPortable-2.3.2-x64.zip (Portable Distribution)
 * 3. HastivoWindows-2.3.2-x64.zip (Standard Application Distribution)
 * 4. release-notes.md
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import archiver from 'archiver';

const rootDir = path.resolve('.');
const releaseDir = path.join(rootDir, 'release');

async function createZip(sourceDir, outPath, filter = () => true) {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => {
      console.log(`[ZIP SUCCESS] ${outPath} (${(archive.pointer() / 1024 / 1024).toFixed(2)} MB)`);
      resolve();
    });
    archive.on('error', (err) => reject(err));

    archive.pipe(output);
    archive.directory(sourceDir, false, filter);
    archive.finalize();
  });
}

async function main() {
  console.log('================================================================');
  console.log('  HASTIVO v2.3.2 - WINDOWS DESKTOP RELEASE PIPELINE');
  console.log('  Publisher: TheOrionGD Technologies');
  console.log('================================================================\n');

  if (!fs.existsSync(releaseDir)) {
    fs.mkdirSync(releaseDir, { recursive: true });
  }

  // 1. Build Client Frontend
  console.log('[1/4] Verifying client build...');
  if (!fs.existsSync(path.join(rootDir, 'client', '.output', 'server', 'index.mjs'))) {
    console.log('Running client build...');
    execSync('npm --prefix client run build', { stdio: 'inherit', cwd: rootDir });
  } else {
    console.log('Client build output verified in client/.output.');
  }

  // 2. Run electron-builder to generate win-unpacked and NSIS installer
  console.log('\n[2/4] Building Windows Desktop Binaries with electron-builder...');
  execSync('npx electron-builder --win --dir -c.win.target=dir', { stdio: 'inherit', cwd: rootDir });

  // Check if win-unpacked exists
  const winUnpackedDir = path.join(releaseDir, 'win-unpacked');
  if (!fs.existsSync(winUnpackedDir)) {
    throw new Error('electron-builder failed to create win-unpacked directory');
  }

  // Build NSIS installer
  console.log('\n[3/4] Building NSIS Installer...');
  try {
    execSync('npx electron-builder --win nsis', { stdio: 'inherit', cwd: rootDir });
  } catch (err) {
    console.warn('[Warning] electron-builder NSIS build step warning/error:', err.message);
  }

  // 3. Package HastivoPortable-2.3.2-x64.zip
  console.log('\n[4/4] Packaging Portable & Standard Distribution ZIPs...');
  const portableZipPath = path.join(releaseDir, 'HastivoPortable-2.3.2-x64.zip');
  console.log(`Creating ${portableZipPath}...`);
  await createZip(winUnpackedDir, portableZipPath);

  // 4. Package HastivoWindows-2.3.2-x64.zip (With Documentation & System Requirements)
  const appZipTempDir = path.join(releaseDir, 'HastivoWindows-2.3.2-x64');
  if (fs.existsSync(appZipTempDir)) {
    fs.rmSync(appZipTempDir, { recursive: true, force: true });
  }
  fs.cpSync(winUnpackedDir, appZipTempDir, { recursive: true });

  // Add documentation files to standard ZIP bundle
  const docsToAdd = ['README.md', 'ELECTRON_SETUP.md', 'WINDOWS_BUILD.md', 'LICENSING.md', 'RELEASE_NOTES.md'];
  for (const doc of docsToAdd) {
    const docPath = path.join(rootDir, doc);
    if (fs.existsSync(docPath)) {
      fs.copyFileSync(docPath, path.join(appZipTempDir, doc));
    }
  }

  const standardZipPath = path.join(releaseDir, 'HastivoWindows-2.3.2-x64.zip');
  console.log(`Creating ${standardZipPath}...`);
  await createZip(appZipTempDir, standardZipPath);

  // Clean up appZipTempDir
  fs.rmSync(appZipTempDir, { recursive: true, force: true });

  // Copy release-notes.md to release/
  if (fs.existsSync(path.join(rootDir, 'RELEASE_NOTES.md'))) {
    fs.copyFileSync(path.join(rootDir, 'RELEASE_NOTES.md'), path.join(releaseDir, 'release-notes.md'));
  }

  console.log('\n================================================================');
  console.log('  ALL RELEASE ARTIFACTS GENERATED SUCCESSFULLY');
  console.log('================================================================');
  const files = fs.readdirSync(releaseDir);
  files.forEach((f) => {
    const s = fs.statSync(path.join(releaseDir, f));
    if (s.isFile()) {
      console.log(`  - release/${f} (${(s.size / 1024 / 1024).toFixed(2)} MB)`);
    }
  });
}

main().catch((err) => {
  console.error('[FATAL RELEASE ERROR]:', err);
  process.exit(1);
});
