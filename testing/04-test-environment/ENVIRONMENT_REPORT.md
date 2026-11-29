# Environment Report - Hastivo Platform
**STLC Phase 4 Deliverable**  
**Generated Date:** 2026-11-28  

## 1. System Runtime & Tooling Versions
- **Operating System:** Windows (Workstation)
- **Node.js Version:** `v26.13.1`
- **npm Version:** `12.2.3`
- **Python Version:** `3.14.10`
- **Testing Frameworks:** Node.js native runner, `unittest`, `ws`, `bcryptjs`, `jsonwebtoken`
- **Database Subsystem:** MongoDB (Mongoose v8.8.1 with in-memory persistence fallback)

## 2. Service Endpoints & Port Strategy
- **Core API Gateway (`server/server.js`):** Port 5000 (HTTP/JSON)
- **Real-time Microservice (`services/server.js`):** Port 5002 (HTTP & WebSocket duplex hub)
- **AI Translation Service (`models/run_server.py`):** Port 8000 (FastAPI/Uvicorn)
- **Computer Vision Service (`images/run_server.py`):** Port 8001 (FastAPI/Uvicorn)

## 3. Environment Isolation & Safety Verification
- External notification calls (FCM & Brevo) operate with defensive token checks and fallback mocking to protect against unauthorized external transmissions.
- Direct database schema models are exercised in isolated memory structures.
- Secret and credential scanners ensure zero live tokens are exposed or manipulated.
