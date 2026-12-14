# API Gateway with JWT Authentication

A Node.js & Fastify web application that serves a product catalog frontend, handles custom JWT authentication, and acts as an API gateway to an external REST API.

## Features
- **Custom JWT Auth (`jwt.js`):** Manual HMAC-SHA256 token signing and verification using Node's built-in `node:crypto` (15-minute expiration).
- **API Gateway (`server.js`):** Proxies `/api/*` requests (including pagination query parameters) to an external API via native `fetch`, returning `502` on upstream errors.
- **Route Protection:** `preHandler` hook validates `Authorization: Bearer <token>` on all `/api/*` routes and rejects unauthorized requests with `401`.
- **Frontend (`public/`):** Plain HTML/CSS/JS interface with login/logout flow, `localStorage` token handling, client-side JWT payload decoding, dynamic product rendering, pagination, and automatic logout on `401`.
- **Unit Tests:** Built with `node:test` and `node:assert/strict` — covers pure JWT functions (`jwt.test.js`) and gateway routes using a stubbed `fetch` (`server.test.js`).

## Tech Stack
- Node.js (ESM), Fastify, `@fastify/static`, `dotenv`
- Vanilla HTML, CSS, JavaScript
- `node:test`

## Setup & Run
1. Install dependencies:
   ```bash
   npm install

2. Create a .env file based on .env.example.

3. Start the server:
```
node server.js
```

4. Run tests:
```
npm test
```