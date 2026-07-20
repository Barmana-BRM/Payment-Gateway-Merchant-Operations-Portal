<div align="center">
  <img src="assets/cover.svg" alt="Payment Gateway & Merchant Operations Portal cover" width="100%" />

  # Payment Gateway & Merchant Operations Portal

  **A full-stack merchant operations showcase for payments, settlements, support, and risk review.**

  [English](README.md) · [فارسی](README.fa.md) · [العربية](README.ar.md)

  ![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge) ![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge) ![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge) ![Status](https://img.shields.io/badge/Status-Portfolio%20implementation-0F766E?style=for-the-badge)
</div>

## ✨ Overview

Full-stack merchant portal for payments, transaction analytics, settlements, reconciliation, support, audit logs, virtual cards, and AI-assisted fraud review.

This repository is presented as a **full-stack application prototype** for a company engineering portfolio. The documentation separates implemented behavior from production recommendations so reviewers can quickly understand the scope.

## 🚀 Key capabilities

- Payment and transaction lifecycle dashboard
- Merchant profile and settlement requests
- Transaction ledger and reconciliation tools
- Support tickets and chat workflows
- Employee, system, and audit controls
- Virtual cards and AI-assisted fraud analysis

## 🧭 Architecture

<img src="assets/architecture.svg" alt="Conceptual architecture" width="100%" />

## 🧰 Technology stack

**React 19, TypeScript, Vite 6, Tailwind CSS 4, Motion, Lucide Icons, Express, Recharts, Google Gemini SDK**

## 📁 Repository structure

```text
├── assets/
├── src/
├── .env.example
├── .gitignore
├── index.html
├── metadata.json
├── package-lock.json
├── package.json
├── README.md
├── server.ts
├── tsconfig.json
└── vite.config.ts
```

## ▶️ Run locally

### Prerequisites

- Node.js 20 or newer
- npm 10 or newer

```bash
git clone <repository-url>
cd payment-gateway-merchant-portal
npm install
cp .env.example .env
npm run dev
```

> For frontend-only demonstrations, the environment file can remain unused. Never commit real secrets.

## 🔐 Environment variables

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Server-side Gemini API access |
| `APP_URL` | Public application URL |

## 📜 Available scripts

| Command | Action |
|---|---|
| `npm run dev` | `tsx server.ts` |
| `npm run build` | `vite build && esbuild server.ts --bundle --platform=node --format=cjs --packages=external --sourcemap --outfile=dist/server.cjs` |
| `npm run start` | `node dist/server.cjs` |
| `npm run preview` | `vite preview` |
| `npm run clean` | `rm -rf dist server.js` |
| `npm run lint` | `tsc --noEmit` |

## 🔌 API surface

- `GET /api/state`
- `POST /api/reset`
- `POST /api/pay`
- `POST /api/merchant/update`
- `POST /api/settlement/request`
- `POST /api/ticket/create`
- `POST /api/ticket/reply`
- `POST /api/fraud-analyze`
- `POST /api/employees/create`
- `POST /api/employees/suspend`
- `POST /api/employees/tamper`
- `POST /api/system/config`
- `POST /api/company-cards/create`
- `POST /api/company-cards/toggle`
- `POST /api/company-cards/delete`
- `POST /api/reconciliation/run`
- `POST /api/reconciliation/reconcile`
- `POST /api/gemini/chat`

## 🧪 Current repository profile

| Item | Value |
|---|---|
| Source files | 24 |
| Code files | 15 |
| Approximate code lines | 6,505 |
| Application type | Full-stack application prototype |
| Documentation languages | English, Persian, Arabic |

## 🛡️ Security and production note

All merchant keys and transactions in this repository are sanitized demonstration data. A production payment platform requires a compliant payment processor, secure key vault, database, authentication, authorization, PCI controls, rate limiting, and comprehensive auditability.

Sensitive values have been removed or replaced with safe placeholders in this GitHub-ready package. Review `SECURITY.md` before publication.

## 🗺️ Recommended next steps

1. Add automated unit, integration, and end-to-end tests.
2. Add CI for type checking, build verification, and dependency review.
3. Document deployment, monitoring, backup, and rollback procedures.
4. Replace demo data and simulated integrations with governed services.
5. Add the organization’s approved license and branding information.

## 📄 License

No open-source license has been selected in this package. See `LICENSE-NOTICE.md` before making the repository public.
