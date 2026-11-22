# BorderMath Frontend (Multi-Tenant Global Mobility Platform)

The React 19 + TypeScript + Vite frontend for **BorderMath**, redesigned from a single-user Firebase prototype into a multi-tenant enterprise SaaS client talking to the **Go Middleware Gateway** and **Rust + Python Backend**.

## Companion Repositories
- **Frontend (this repo)**: [`sujaysun101/BorderMath`](https://github.com/sujaysun101/BorderMath) — React 19 + TypeScript + Tailwind v4 + MSAL (`@azure/msal-browser`)
- **Middleware**: [`sujaysun101/BorderMath-middleware`](https://github.com/sujaysun101/BorderMath-middleware) — Go API Gateway, Microsoft Entra ID OIDC/JWKS Auth, Multi-Tenant RBAC, Rate Limiting & BFF Orchestration
- **Backend**: [`sujaysun101/BorderMath-backend`](https://github.com/sujaysun101/BorderMath-backend) — Rust Compliance & Visa Math Engine + Python FastAPI Multi-Tenant Data, Vault, Live FX & Regulations Service

## Features
- **Enterprise Identity**: Microsoft Entra ID (Azure AD) SSO via MSAL + Local Dev JWT hybrid mode.
- **Multi-Tenant Workspaces & RBAC**: Switch workspaces, create new organization tenants, invite team members (`owner`, `admin`, `member`, `viewer`), and inspect tenant-scoped Audit Logs.
- **Explorer & Real-Time Compliance**: Drag-and-drop multi-country itinerary planner backed by the Rust Schengen 90/180 rolling-window & 183-day tax residency engine.
- **Tenant-Isolated Document Vault**: Upload/download SHA-256 verified passport & visa files, track visa applications, and export vault data to CSV.
- **Tools**: Live FX Currency Converter, per-leg visa cost analysis, and Schengen usage trend chart.

## Local Development
```bash
cp .env.example .env.local
npm install
npm run dev
```
Opens on `http://localhost:3000` and connects to `BorderMath-middleware` on `http://localhost:8080`.
