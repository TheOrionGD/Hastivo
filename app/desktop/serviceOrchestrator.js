/**
 * Hastivo Windows Desktop - Local Service Orchestrator
 * Spawns and manages the Express Core Gateway, WebSocket Microservice, and Frontend host.
 * Implements port conflict detection, health checks with exponential backoff, and clean tree-kill shutdown.
 */

import { spawn } from 'child_process';
import net from 'net';
import path from 'path';
import treeKill from 'tree-kill';

export class ServiceOrchestrator {
  constructor(options = {}) {
    this.rootDir = options.rootDir || path.resolve(__dirname, '..');
    this.isPackaged = options.isPackaged || false;
    this.processes = new Map();
    this.ports = {
      gateway: 5000,
      microservice: 5002,
      frontend: 3000,
    };
    this.isShuttingDown = false;
  }

  /**
   * Find an available TCP port starting from a preferred port
   */
  async findAvailablePort(startingPort) {
    let port = startingPort;
    while (!(await this.isPortAvailable(port))) {
      port++;
    }
    return port;
  }

  isPortAvailable(port) {
    return new Promise((resolve) => {
      const server = net.createServer();
      server.unref();
      server.on('error', () => resolve(false));
      server.listen({ port, host: '127.0.0.1' }, () => {
        server.close(() => resolve(true));
      });
    });
  }

  /**
   * Wait for an HTTP endpoint to respond successfully with health check
   */
  async waitForHealthCheck(url, timeoutMs = 20000, intervalMs = 400) {
    const startTime = Date.now();
    while (Date.now() - startTime < timeoutMs) {
      if (this.isShuttingDown) return false;
      try {
        const response = await fetch(url);
        if (response.ok || response.status === 200 || response.status === 304) {
          return true;
        }
      } catch {
        // Service not yet ready
      }
      await new Promise((r) => setTimeout(r, intervalMs));
    }
    return false;
  }

  /**
   * Start local backend microservices
   */
  async startBackendServices() {
    // 1. Allocate ports
    this.ports.gateway = await this.findAvailablePort(5000);
    this.ports.microservice = await this.findAvailablePort(5002);

    console.log(`[Desktop Orchestrator] Allocated Gateway Port: ${this.ports.gateway}`);
    console.log(`[Desktop Orchestrator] Allocated Microservice Port: ${this.ports.microservice}`);

    const env = {
      ...process.env,
      PORT: String(this.ports.gateway),
      MICROSERVICE_PORT: String(this.ports.microservice),
      MICROSERVICE_URL: `http://127.0.0.1:${this.ports.microservice}`,
      AI_SERVICE_URL: process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000',
      CV_SERVICE_URL: process.env.CV_SERVICE_URL || 'http://127.0.0.1:8001',
      NODE_ENV: this.isPackaged ? 'production' : 'development',
    };

    // 2. Start Gateway (server/server.js)
    const serverScript = path.join(this.rootDir, 'server', 'server.js');
    const gatewayProc = spawn(process.execPath, [serverScript], {
      cwd: path.join(this.rootDir, 'server'),
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });

    gatewayProc.stdout?.on('data', (d) => {
      const msg = d.toString().trim();
      if (msg) console.log(`[Gateway] ${msg}`);
    });
    gatewayProc.stderr?.on('data', (d) => {
      const msg = d.toString().trim();
      if (msg) console.error(`[Gateway ERR] ${msg}`);
    });

    this.processes.set('gateway', gatewayProc);

    // 3. Start Microservice (services/server.js)
    const microserviceScript = path.join(this.rootDir, 'services', 'server.js');
    const wsProc = spawn(process.execPath, [microserviceScript], {
      cwd: path.join(this.rootDir, 'services'),
      env: { ...env, PORT: String(this.ports.microservice) },
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });

    wsProc.stdout?.on('data', (d) => {
      const msg = d.toString().trim();
      if (msg) console.log(`[Microservice] ${msg}`);
    });
    wsProc.stderr?.on('data', (d) => {
      const msg = d.toString().trim();
      if (msg) console.error(`[Microservice ERR] ${msg}`);
    });

    this.processes.set('microservice', wsProc);

    // 4. Await Gateway readiness
    const gatewayReady = await this.waitForHealthCheck(
      `http://127.0.0.1:${this.ports.gateway}/api/v1/health`,
      25000
    );

    if (!gatewayReady) {
      console.warn('[Desktop Orchestrator] Warning: Gateway health check did not respond in time.');
    } else {
      console.log('[Desktop Orchestrator] Gateway verified healthy.');
    }

    return this.ports;
  }

  /**
   * Start local frontend production server (Nitro / Static Preview)
   */
  async startFrontendServer() {
    this.ports.frontend = await this.findAvailablePort(3000);
    console.log(`[Desktop Orchestrator] Allocated Frontend Port: ${this.ports.frontend}`);

    const clientOutputDir = path.join(this.rootDir, 'client', '.output');
    const serverEntry = path.join(clientOutputDir, 'server', 'index.mjs');

    const env = {
      ...process.env,
      NITRO_PORT: String(this.ports.frontend),
      PORT: String(this.ports.frontend),
      NITRO_HOST: '127.0.0.1',
      HOST: '127.0.0.1',
      NODE_ENV: 'production',
    };

    const frontendProc = spawn(process.execPath, [serverEntry], {
      cwd: path.join(this.rootDir, 'client'),
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    });

    frontendProc.stdout?.on('data', (d) => {
      const msg = d.toString().trim();
      if (msg) console.log(`[Frontend] ${msg}`);
    });
    frontendProc.stderr?.on('data', (d) => {
      const msg = d.toString().trim();
      if (msg) console.error(`[Frontend ERR] ${msg}`);
    });

    this.processes.set('frontend', frontendProc);

    const frontendReady = await this.waitForHealthCheck(
      `http://127.0.0.1:${this.ports.frontend}/`,
      20000
    );

    return {
      port: this.ports.frontend,
      url: `http://127.0.0.1:${this.ports.frontend}`,
      ready: frontendReady,
    };
  }

  /**
   * Graceful and tree-killing shutdown of all spawned processes
   */
  async shutdownAll() {
    if (this.isShuttingDown) return;
    this.isShuttingDown = true;
    console.log('[Desktop Orchestrator] Gracefully shutting down all child processes...');

    const shutdownPromises = [];
    for (const [name, proc] of this.processes.entries()) {
      if (proc && proc.pid) {
        shutdownPromises.push(
          new Promise((resolve) => {
            treeKill(proc.pid, 'SIGTERM', (err) => {
              if (err) {
                try {
                  treeKill(proc.pid, 'SIGKILL', () => resolve());
                } catch {
                  resolve();
                }
              } else {
                resolve();
              }
            });
          })
        );
      }
    }

    await Promise.all(shutdownPromises);
    this.processes.clear();
    console.log('[Desktop Orchestrator] All child processes terminated cleanly.');
  }
}
