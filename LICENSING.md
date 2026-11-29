# Hastivo Desktop — Software Licensing & Activation Architecture

## Overview

Hastivo Windows Desktop employs an enterprise-grade cryptographic licensing system designed to bind valid software purchases to specific hardware without relying on insecure client-side boolean flags or plaintext localStorage keys.

---

## License Key Format

All official Hastivo desktop license keys follow the standard format:

```
HAST-XXXX-XXXX-XXXX-XXXX
```

- **Prefix:** `HAST` (Hastivo Product Line)
- **Entropy:** 16 base-32 alphanumeric characters divided into 4 quads.
- **Example:** `HAST-6WNS-BAPT-6H3F-2ZLZ`

---

## Security Mechanisms

### 1. Hardware Binding (Device Fingerprint)
The system calculates a SHA-256 digest of immutable machine properties:
- Motherboard UUID / Machine GUID
- CPU architecture and core identification
- Operating system hostname and system memory profile

The license is locked to the activating device. Transferring encrypted activation files to another machine results in an immediate `DEVICE_MISMATCH` status.

### 2. Windows DPAPI Encryption (`safeStorage`)
Active license credentials, expiry timestamps, and signed tokens are encrypted at rest using Electron's native `safeStorage.encryptString()`. This uses the **Windows Data Protection API (DPAPI)** with credentials tied directly to the Windows user account:
- Tokens cannot be decrypted by unauthorized users or external software.
- The activation file is stored at `%APPDATA%\Hastivo\hastivo_license.enc`.

### 3. Offline Grace Period (14 Days)
To accommodate offline field use (e.g. classrooms, non-governmental organizations, medical facilities):
- The desktop application operates seamlessly offline for up to **14 consecutive days** from the last verified timestamp.
- If the offline grace period expires, the user is prompted to reconnect to the network for renewal.

---

## Server Verification Contract (Authoritative API)

For live enterprise activations, the licensing engine contacts:

`POST /api/v1/license/verify`

### Request Payload:
```json
{
  "licenseKey": "HAST-XXXX-XXXX-XXXX-XXXX",
  "deviceId": "a8f3b...64hex",
  "appId": "com.hastivo.theoriongd",
  "version": "2.3.2"
}
```

### Authoritative Response Payload:
```json
{
  "valid": true,
  "status": "ACTIVE",
  "licensedTo": "Organization Name",
  "plan": "Enterprise Pro",
  "expiresAt": "2027-11-29T12:00:00.000Z",
  "signature": "base64_rsa_sha256_signature"
}
```

---

## Managing Licenses on Desktop

- **Deactivate Device:** Navigate to `File -> License Status & Details -> Deactivate` to release the license binding before migrating hardware.
- **License Keys Storage:** License keys are kept strictly out of git history. Refer to the securely generated `LICENSE_KEYS.txt` on the build machine.
