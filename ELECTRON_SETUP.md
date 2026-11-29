# Hastivo Desktop — Electron Setup & Architecture Guide

## Overview

Hastivo Windows Desktop is a standalone, production-ready desktop application engineered with Electron v33.2.1, Node.js, and TanStack Start / Nitro SSR. It packages the entire assistive Indian Sign Language platform into a native Windows executable with zero reliance on external developer servers.

---

## Architecture

```
                                  +---------------------------------------------+
                                  |         HASTIVO ELECTRON ARCHITECTURE       |
                                  +---------------------------------------------+
                                                         |
         +-----------------------------------------------+-----------------------------------------------+
         |                                               |                                               |
         v                                               v                                               v
+-----------------------+                     +-----------------------+                     +-----------------------+
|    MAIN PROCESS       |                     |    PRELOAD BRIDGE     |                     |    RENDERER PROCESS   |
| - desktop/main.js     | <=================> | - desktop/preload.js  | <=================> | - TanStack Start SSR  |
| - ServiceOrchestrator |      Typed IPC      | - contextIsolation:on |     Secure API      | - 3D Avatar Three.js  |
| - LicenseManager      |                     | - nodeIntegration:off |                     | - MediaPipe Vision    |
| - Windows DPAPI       |                     | - Typed IPC functions |                     | - DPiP Floating HUD   |
+-----------------------+                     +-----------------------+                     +-----------------------+
```

### 1. Main Process (`desktop/main.js`)
- Lifecycle Management: Controls application startup, window states, native application menus, and system tray.
- Single-Instance Enforcement: Prevents conflicting instances through `app.requestSingleInstanceLock()`.
- Windows Registration: Registers `com.hastivo.theoriongd` in Windows for taskbar grouping and native notification handling.
- Process Tree Termination: Uses `tree-kill` to safely terminate child backend processes on exit.

### 2. Preload Process (`desktop/preload.js`)
- Security Boundary: Runs in isolated context with `contextIsolation: true` and `nodeIntegration: false`.
- Controlled API: Exposes `window.hastivoDesktop` exclusively with strictly validated IPC channels for licensing, window controls, notifications, and file dialogs.

### 3. Local Service Orchestrator (`desktop/serviceOrchestrator.js`)
- Dynamic Port Allocation: Probes available local ports (5000+ for Core Gateway, 5002+ for WebSocket Microservice, 3000+ for Frontend Nitro Host).
- Process Management: Spawns Node.js microservices in background child processes.
- Health Probing: Executes exponential backoff health checks (`/api/v1/health` and `/`) before presenting the UI window.

---

## Development Setup

To launch the desktop application in development mode alongside the live client and backend:

```bash
# Terminal 1: Start Backend Core Gateway & Microservices
npm run dev:backend
npm run dev:services

# Terminal 2: Start Client Development Server
npm run dev:frontend

# Terminal 3: Launch Electron Desktop Development
npm run electron:dev
```
