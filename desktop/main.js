/**
 * Hastivo Windows Desktop - Electron Main Process
 * Version: 2.3.2
 * Publisher: TheOrionGD Technologies
 * Application ID: com.hastivo.theoriongd
 * Platform: Windows 10 & 11 (64-bit)
 */

import electron from 'electron';
const { app, BrowserWindow, ipcMain, shell, Menu, Tray, nativeImage, dialog, Notification } = electron;
import path from 'path';
import { fileURLToPath } from 'url';
import { ServiceOrchestrator } from './serviceOrchestrator.js';
import { LicenseManager } from './licensing/licenseManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Set application user model ID for Windows Taskbar & Notifications
app.setAppUserModelId('com.hastivo.theoriongd');

// Enforce single instance lock
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
}

let mainWindow = null;
let activationWindow = null;
let tray = null;
let serviceOrchestrator = null;
let licenseManager = null;
let allocatedPorts = { gateway: 5000, microservice: 5002, frontend: 3000 };

// Initialize Service Orchestrator and License Manager
serviceOrchestrator = new ServiceOrchestrator({
  rootDir,
  isPackaged: app.isPackaged,
});

licenseManager = new LicenseManager({
  appId: 'com.hastivo.theoriongd',
  version: '2.3.2',
});

function createMainWindow(frontendUrl) {
  const iconPath = path.join(__dirname, 'assets', 'icon.ico');

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'Hastivo — Assistive Indian Sign Language Platform v2.3.2',
    icon: iconPath,
    show: false,
    frame: true,
    backgroundColor: '#090d16',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  });

  // Native Menu
  createApplicationMenu();

  // Load Frontend URL
  mainWindow.loadURL(frontendUrl).catch((err) => {
    console.error('[Main] Failed to load frontend URL:', err);
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.focus();
  });

  // External link security: open standard web links in system browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http:') || url.startsWith('https:')) {
      // Allow internal navigation within local server, else open in external browser
      const parsed = new URL(url);
      if (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost') {
        return { action: 'allow' };
      }
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    const parsed = new URL(url);
    if (parsed.hostname !== '127.0.0.1' && parsed.hostname !== 'localhost') {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createActivationWindow() {
  if (activationWindow) {
    activationWindow.focus();
    return;
  }

  const iconPath = path.join(__dirname, 'assets', 'icon.ico');

  activationWindow = new BrowserWindow({
    width: 540,
    height: 640,
    resizable: false,
    maximizable: false,
    title: 'Hastivo Activation — TheOrionGD Technologies',
    icon: iconPath,
    backgroundColor: '#0f172a',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  activationWindow.loadFile(path.join(__dirname, 'licensing', 'activation.html'));

  activationWindow.on('closed', async () => {
    activationWindow = null;
    // Check if activated now
    const status = await licenseManager.checkLicenseStatus();
    if (status.isActivated && !mainWindow) {
      await launchMainApplication();
    } else if (!status.isActivated && !mainWindow) {
      app.quit();
    }
  });
}

function createApplicationMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'License Status & Details',
          click: async () => {
            const status = await licenseManager.checkLicenseStatus();
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'Hastivo License Information',
              message: `Status: ${status.status}\nLicensed To: ${status.licensedTo || 'N/A'}\nPlan: ${status.plan || 'Standard'}\nExpires: ${status.expiresAt || 'N/A'}\nDevice ID: ${status.deviceId?.substring(0, 16)}...`,
              buttons: ['OK'],
            });
          },
        },
        { type: 'separator' },
        { label: 'Exit Hastivo', role: 'quit' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Accessibility & Tools',
      submenu: [
        {
          label: '3D Kinematics Avatar Studio',
          click: () => mainWindow?.loadURL(`http://127.0.0.1:${allocatedPorts.frontend}/hastivo/text-to-sign`),
        },
        {
          label: 'Sign Language to Text Studio',
          click: () => mainWindow?.loadURL(`http://127.0.0.1:${allocatedPorts.frontend}/hastivo/sign-to-text`),
        },
        {
          label: 'Spatial Floating Companion',
          click: () => mainWindow?.loadURL(`http://127.0.0.1:${allocatedPorts.frontend}/hastivo/companion`),
        },
        {
          label: 'Real-Time Duplex Conversation',
          click: () => mainWindow?.loadURL(`http://127.0.0.1:${allocatedPorts.frontend}/hastivo/conversation`),
        },
      ],
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'Hastivo Documentation',
          click: () => shell.openExternal('https://github.com/theoriongd/hastivo'),
        },
        {
          label: 'About Hastivo Desktop',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'About Hastivo',
              message: 'Hastivo Assistive Indian Sign Language Platform\nVersion: 2.3.2\nPublisher: TheOrionGD Technologies\nAuthor: TheOrionGD\nPlatform: Windows 10 & 11 (64-bit)\nFramework: Electron v33.2.1',
              buttons: ['OK'],
            });
          },
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function setupTray() {
  try {
    const iconPath = path.join(__dirname, 'assets', 'icon.ico');
    const trayIcon = nativeImage.createFromPath(iconPath);
    tray = new Tray(trayIcon);
    tray.setToolTip('Hastivo Desktop v2.3.2 — TheOrionGD Technologies');

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Show Hastivo',
        click: () => {
          if (mainWindow) {
            mainWindow.show();
            mainWindow.focus();
          }
        },
      },
      {
        label: 'Open Companion HUD',
        click: () => {
          if (mainWindow) {
            mainWindow.show();
            mainWindow.loadURL(`http://127.0.0.1:${allocatedPorts.frontend}/hastivo/companion`);
          }
        },
      },
      { type: 'separator' },
      { label: 'Quit', role: 'quit' },
    ]);

    tray.setContextMenu(contextMenu);
    tray.on('double-click', () => {
      if (mainWindow) {
        mainWindow.show();
        mainWindow.focus();
      }
    });
  } catch (err) {
    console.warn('[Main] Tray creation omitted or failed:', err.message);
  }
}

// IPC Handlers Registration
function registerIpcHandlers() {
  // Licensing
  ipcMain.handle('license:get-status', async () => {
    return await licenseManager.checkLicenseStatus();
  });

  ipcMain.handle('license:activate', async (_event, { licenseKey, customerInfo }) => {
    return await licenseManager.activate(licenseKey, customerInfo);
  });

  ipcMain.handle('license:deactivate', async () => {
    return await licenseManager.deactivate();
  });

  ipcMain.handle('license:get-device-id', async () => {
    return licenseManager.getDeviceIdentifier();
  });

  ipcMain.handle('license:open-activation-dialog', async () => {
    createActivationWindow();
  });

  // Window Controls
  ipcMain.on('window:minimize', () => mainWindow?.minimize());
  ipcMain.on('window:maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.restore();
    } else {
      mainWindow?.maximize();
    }
  });
  ipcMain.on('window:restore', () => mainWindow?.restore());
  ipcMain.on('window:close', () => mainWindow?.close());
  ipcMain.handle('window:is-maximized', () => mainWindow?.isMaximized() || false);

  // System & Dialogs
  ipcMain.handle('system:open-external', async (_event, url) => {
    if (url.startsWith('http:') || url.startsWith('https:')) {
      await shell.openExternal(url);
    }
  });

  ipcMain.on('system:show-notification', (_event, { title, body }) => {
    if (Notification.isSupported()) {
      new Notification({ title: title || 'Hastivo', body: body || '', icon: path.join(__dirname, 'assets', 'icon.png') }).show();
    }
  });

  ipcMain.handle('dialog:show-open', async (_event, options) => {
    return await dialog.showOpenDialog(mainWindow, options);
  });

  ipcMain.handle('dialog:show-save', async (_event, options) => {
    return await dialog.showSaveDialog(mainWindow, options);
  });

  ipcMain.handle('system:get-endpoints', () => ({
    gatewayUrl: `http://127.0.0.1:${allocatedPorts.gateway}`,
    microserviceUrl: `http://127.0.0.1:${allocatedPorts.microservice}`,
    websocketUrl: `ws://127.0.0.1:${allocatedPorts.microservice}/ws/v1/conversation`,
    frontendUrl: `http://127.0.0.1:${allocatedPorts.frontend}`,
  }));
}

async function launchMainApplication() {
  console.log('[Main] Launching backend microservices...');
  allocatedPorts = await serviceOrchestrator.startBackendServices();

  let frontendUrl = '';
  if (!app.isPackaged && process.env.ELECTRON_DEV_URL) {
    frontendUrl = process.env.ELECTRON_DEV_URL;
  } else {
    // Start local production SSR host
    const frontendHost = await serviceOrchestrator.startFrontendServer();
    allocatedPorts.frontend = frontendHost.port;
    frontendUrl = frontendHost.url;
  }

  console.log(`[Main] Loading frontend from: ${frontendUrl}`);
  createMainWindow(frontendUrl);
  setupTray();
}

// App Lifecycle
app.whenReady().then(async () => {
  registerIpcHandlers();

  // Check License Status on launch
  const licenseStatus = await licenseManager.checkLicenseStatus();
  console.log(`[Main] Initial License Check: ${licenseStatus.status} (Activated: ${licenseStatus.isActivated})`);

  if (!licenseStatus.isActivated) {
    createActivationWindow();
  } else {
    await launchMainApplication();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      if (!mainWindow) launchMainApplication();
    }
  });
});

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  }
});

app.on('before-quit', async (event) => {
  if (serviceOrchestrator) {
    event.preventDefault();
    await serviceOrchestrator.shutdownAll();
    app.exit(0);
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
