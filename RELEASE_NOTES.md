# Release Notes — Hastivo Desktop v2.3.2

**Release Date:** November 2026  
**Publisher:** TheOrionGD Technologies  
**Application ID:** `com.hastivo.theoriongd`  
**Platform:** Windows 10 & 11 (64-bit)  

---

## What's New in v2.3.2 Desktop Edition

Hastivo v2.3.2 marks the official release of the standalone, production-ready Windows desktop software distribution.

### 1. Autonomous Desktop Architecture
- Engineered with Electron v33.2.1 and Nitro SSR.
- Bundled Express API Gateway and duplex WebSocket microservices running as managed child processes.
- Dynamic port allocation eliminates port conflicts with existing local servers.
- Single-instance enforcement and clean process-tree termination.

### 2. Cryptographic Software Licensing & Device Activation
- Hardware fingerprinting binds activations to genuine hardware.
- Windows DPAPI encryption (`safeStorage`) secures license credentials at rest.
- Dedicated modern activation interface with real-time key formatting and error feedback.
- 14-day offline grace period for remote field deployments.

### 3. Complete Windows Integration
- Professional NSIS executable setup installer (`HastivoSetup-2.3.2-x64.exe`).
- Zero-install Portable ZIP package (`HastivoPortable-2.3.2-x64.zip`).
- Full Windows application distribution ZIP with documentation (`HastivoWindows-2.3.2-x64.zip`).
- Official multi-resolution Windows `.ico` branding and taskbar notifications.
- Document Picture-in-Picture (DPiP) floating companion HUD support for video conferences.

---

## Verification & Integrity

All distribution packages have been verified under automated test runners:
- STLC Test Suite: 23/23 tests passing (100% pass rate).
- Zero known defects across core avatar kinematics, vision tracking, and audio transcription.
