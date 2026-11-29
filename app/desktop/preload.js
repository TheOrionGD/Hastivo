/**
 * Hastivo Windows Desktop - Preload Bridge
 * Context Isolation: true
 * Node Integration: false
 * Controlled typed API exposed as window.hastivoDesktop
 */

import { contextBridge, ipcRenderer } from 'electron';

const hastivoDesktopAPI = {
  // Application Information
  appInfo: {
    name: 'Hastivo',
    appId: 'com.hastivo.theoriongd',
    version: '2.3.2',
    publisher: 'TheOrionGD Technologies',
    author: 'TheOrionGD',
    platform: 'win32',
  },

  // Licensing & Activation
  licensing: {
    getStatus: () => ipcRenderer.invoke('license:get-status'),
    activate: (licenseKey, customerInfo) => ipcRenderer.invoke('license:activate', { licenseKey, customerInfo }),
    deactivate: () => ipcRenderer.invoke('license:deactivate'),
    getDeviceId: () => ipcRenderer.invoke('license:get-device-id'),
    openActivationDialog: () => ipcRenderer.invoke('license:open-activation-dialog'),
  },

  // Native Window Management
  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    restore: () => ipcRenderer.send('window:restore'),
    close: () => ipcRenderer.send('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:is-maximized'),
  },

  // System & Dialogs
  system: {
    openExternal: (url) => ipcRenderer.invoke('system:open-external', url),
    showNotification: (title, body) => ipcRenderer.send('system:show-notification', { title, body }),
    showOpenDialog: (options) => ipcRenderer.invoke('dialog:show-open', options),
    showSaveDialog: (options) => ipcRenderer.invoke('dialog:show-save', options),
    getEndpoints: () => ipcRenderer.invoke('system:get-endpoints'),
  },

  // Event Listeners
  on: (channel, callback) => {
    const validChannels = ['license-updated', 'endpoint-changed', 'app-notification'];
    if (validChannels.includes(channel)) {
      const subscription = (_event, ...args) => callback(...args);
      ipcRenderer.on(channel, subscription);
      return () => ipcRenderer.removeListener(channel, subscription);
    }
  },
};

contextBridge.exposeInMainWorld('hastivoDesktop', hastivoDesktopAPI);
