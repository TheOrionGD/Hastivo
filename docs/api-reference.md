# API & Service Reference — Hastivo

This document outlines the verified API endpoints and communication protocols in the Hastivo ecosystem.

---

## 1. Gateway REST API (`:5000`)

### Authentication & Sessions
- `POST /api/v1/auth/guest`
  - **Description:** Issues an anonymous signed guest JWT.
  - **Body:** `{ "fingerprint": string }`
  - **Response:** `{ "token": string, "user": object }`
- `GET /api/v1/auth/me`
  - **Description:** Returns profile metadata for the authenticated user or guest.
  - **Headers:** `Authorization: Bearer <token>`
  - **Response:** `{ "id": string, "email": string, "role": string, "xp": number }`

### Gamification & XP Engine
- `GET /api/v1/xp/percentile`
  - **Description:** Returns user rank calculated with the official NTA JEE Main-style percentile formula:
    $$\text{Percentile} = \frac{\text{Count}(\text{XP} \le \text{User XP})}{\text{Total Valid Users}} \times 100$$
  - **Response:** `{ "xp": number, "percentile": number, "totalCohort": number, "unlockedFeatures": string[] }`

### Natural Language & Grammar Translation
- `POST /api/v1/ai/text-to-gloss`
  - **Description:** Converts input text to ISL SOV gloss tokens.
  - **Body:** `{ "text": string, "sourceLang": string }`
  - **Response:** `{ "original": string, "sov_gloss": string[], "kinematics": object[] }`

---

## 2. Real-Time WebSocket Microservice (`:5002`)

### Connection Endpoint
`ws://localhost:5002/ws/v1`

### Supported Events
| Event Name | Direction | Payload | Description |
|---|---|---|---|
| `conversation:join` | Client $\to$ Server | `{ "roomId": string, "role": string }` | Connects participant to synchronized room |
| `speech:transcript` | Bidirectional | `{ "roomId": string, "text": string }` | Broadcasts transcribed speaker audio |
| `sign:landmarks` | Bidirectional | `{ "roomId": string, "tokens": string[] }` | Broadcasts detected sign gloss tokens |
| `room:participants` | Server $\to$ Client | `{ "count": number, "members": string[] }` | Emits updated participant count |
