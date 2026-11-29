# Contributing to Hastivo

Thank you for your interest in contributing to **Hastivo**, the accessible Indian Sign Language (ISL) communication platform engineered by **Team Hastivo**.

## Code of Conduct
Please review our [Code of Conduct](file:///p:/Hastivo/CODE_OF_CONDUCT.md) before participating in this repository.

## Non-Negotiable Governance Policy
Hastivo enforces a strict **Zero-Placeholder, Zero-Mock-Data, and Zero-Hardcoded-Data** policy:
- No dummy data, fabricated dashboard statistics, or fake translation sequences in production code.
- If a service or model dependency is offline or unconfigured, return explicit service-unavailable states (`UnavailableState`) with retry mechanisms.
- Never commit actual secrets, API tokens, or private credentials to Git.

---

## Engineering Team & PR Review Gates

All contributions undergo review by the four-member engineering council before merging to `main`:

| Member | Role | Review & Gatekeeping Scope |
| :--- | :--- | :--- |
| **Member 1** | **Technical Lead** | Architecture governance, backend gateway (`server/`), duplex WebSocket contracts (`services/`), database schemas, security posture, and final merge authorization. |
| **Member 2** | **Development Engineer** | Frontend client (`client/`, `app/`), Smooth UI component standards, 3D kinematic avatar models, and Python AI/CV modules (`models/`, `images/`). |
| **Member 3** | **Automation Engineer** | Test suite expansion, automated STLC test execution, WebSocket concurrency harnesses, and automated SAST security scan approvals. |
| **Member 4** | **Quality Engineer** | RTM verification, defect reproduction & regression sign-off (`DEF-xx`), boundary testing, and Zero-Known-Defect audit compliance. |

---

## Development Workflow

### 1. Prerequisites
- **Node.js**: v20.x, v22.x, or v24.x
- **Python**: 3.10+ (for AI and Computer Vision services)
- **Git**

### 2. Fork and Clone
```bash
git clone https://github.com/your-username/hastivo.git
cd hastivo
```

### 3. Setting Up Environments
Copy environment sample files into the active services:
```bash
# Server Gateway
cp server/.env.example server/.env

# Real-Time Duplex Microservice
cp services/.env.example services/.env

# AI Service Engine
cp models/.env.example models/.env

# Computer Vision Engine
cp images/.env.example images/.env

# Client Application
cp client/.env.example client/.env
```

### 4. Monorepo Working Directories
- `client/`: Primary TanStack Start + Nitro SSR frontend with 187+ Smooth UI components.
- `app/`: Vite + React showcase application.
- `server/`: Express REST API gateway (`server.js` on port 5000).
- `services/`: Real-time WebSocket duplex communications (`server.js` on port 5002).
- `models/`: Python AI grammar and text-to-sign engine (`port 8000`).
- `images/`: Python OpenCV & MediaPipe computer vision engine (`port 8001`).
- `database/`: Mongoose database schemas (`index.js`).
- `testing/`: Comprehensive 6-Phase STLC test suites and quality audit documents.

### 5. Running STLC Tests Locally
Before submitting a pull request, all automated test suites must pass:
```bash
# 1. Master Sandboxed STLC Suite (41/41 tests across all categories)
node testing/suites/run_all_test_types_sandboxed.js

# 2. Standalone STLC 19-Category Execution
node testing/05-test-execution/run_all_standalone_tests.js

# 3. Python AI and CV Unit Tests
python -m unittest discover -s models/tests -v
python -m unittest discover -s images/tests -v

# 4. Secret Hygiene & SAST Security Scan
python testing/tools/audit_secrets.py

# 5. XP Engine, Rate Limiter & Tutorial Registry Tests
node testing/test_xp_engine.js
node testing/test_rate_limiter.js
node testing/test_tutorial_registry.js

# 6. Client Production Build Verification
npm run build
```

### 6. Submitting a Pull Request
- Create descriptive commit messages adhering to Conventional Commits:
  - `feat: add Tamil fingerspelling kinematic mapping`
  - `fix: handle WebSocket reconnection timeout gracefully`
  - `test: add boundary tests for guest token generation`
  - `docs: update deployment architecture diagram`
- Ensure all PR description fields are complete, referencing any resolved defect IDs (`DEF-xx`).
- Both **Member 1 (Technical Lead)** and **Member 4 (Quality Engineer)** sign-offs are required for release merges.
