# Hastivo Windows Desktop — Build & Packaging Guide

## Overview

This guide details how to compile, package, and generate production release packages for **Hastivo v2.3.2** for Windows 10 and Windows 11 (64-bit).

---

## Prerequisites

- **Operating System:** Windows 10 or Windows 11 (64-bit)
- **Node.js:** v20.x, v22.x, or v26.x
- **Python:** 3.10+ (for Python AI & Computer Vision microservices)
- **Package Manager:** npm (v10+)

---

## Generated Release Artifacts

Executing the release pipeline generates:

```
release/
├── HastivoSetup-2.3.2-x64.exe       # Professional NSIS Executable Installer
├── HastivoPortable-2.3.2-x64.zip    # Zero-install standalone portable distribution
├── HastivoWindows-2.3.2-x64.zip     # Complete Windows application distribution bundle with docs
└── release-notes.md                 # Markdown release notes
```

---

## Build Commands

### 1. Complete Release Pipeline (Recommended)
Generates the NSIS installer, Portable ZIP, and Application ZIP in one automated pass:

```bash
npm run electron:release
# or
python scripts/build-release-packages.py
```

### 2. NSIS Installer Only
Generates `HastivoSetup-2.3.2-x64.exe`:

```bash
npm run electron:build:win
```

### 3. Portable Binary Only
Generates `HastivoPortable-2.3.2-x64.exe`:

```bash
npm run electron:build:portable
```

---

## Installer Features

- **Installation Customization:** Choose installation directory (`Program Files` or User Local AppData).
- **Shortcut Creation:** Automatically configures Start Menu and Desktop shortcuts.
- **Elevation Management:** Operates per-user without requiring unnecessary Administrator elevation.
- **Upgrade Preservation:** Seamlessly preserves user preferences and local data across updates.
- **Clean Uninstallation:** Completely deregisters shortcuts and files while preserving local databases.

---

## Code Signing (Production Release)

To sign the installer with an EV or Standard Authenticode certificate for enterprise distribution:

1. Obtain a `.pfx` code-signing certificate.
2. Set the following environment variables prior to running the build:
   ```cmd
   set CSC_LINK=path\to\certificate.pfx
   set CSC_KEY_PASSWORD=your_certificate_password
   ```
3. Run `npm run electron:release`. `electron-builder` will automatically sign both the uninstaller and the primary executable.
