# Oneallhost

Enterprise African domain registrar & cloud infrastructure platform.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16.3-black.svg)](https://nextjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-24.x-green.svg)](https://nodejs.org/)
[![Turbo](https://img.shields.io/badge/Turborepo-Monorepo-EF4444.svg)](https://turbo.build/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

**Oneallhost** is an ICANN-compliant domain registrar, cloud hosting, and staging platform built for African and global entrepreneurs. It combines international TLDs with African Mobile Money rails (MTN MoMo, Orange Money, Wave), Anycast DNS, developer staging rentals with 100% purchase rebates, and account wallets.

---

## Monorepo Architecture

Turborepo + PNPM workspaces:

```
oneallhost/
├── apps/
│   ├── api/          # Express API Gateway (port 4000)
│   └── web/          # Next.js 16 App Router frontend (port 3000)
├── packages/
│   ├── config/       # Shared TS + ESLint configs
│   ├── db/           # State engine & ledgers
│   ├── payments/     # Swychr + multi-country rates
│   └── ui/           # Design tokens & components
├── LICENSE
└── README.md
```

---

## Core Capabilities

- **Domain registration & search** — Real-time availability across 400+ TLDs, Anycast DNS, WHOIS privacy
- **WHOIS / RDAP** — Live registry queries with clean parsed results
- **WordPress & stack detector** — Theme/plugin/caching detection with SSRF protection
- **Developer staging rentals** — Hourly `*.oneall.app` leases with 100% rebate toward permanent registration
- **African Mobile Money checkout** — MTN, Orange, Wave, M-Pesa + cards + USDT across 18 countries
- **Account wallet** — Multi-currency balance, top-up, pay-with-balance, auto-debit for renewals
- **Security** — SSRF filtering, strict security headers, no production console logging

---

## Quick Start

**Requirements:** Node.js 20+ or 24.x, PNPM 9+

```bash
git clone https://github.com/afconwave/oneallhost.git
cd oneallhost
pnpm install
pnpm build

# Terminal 1
pnpm dev:web          # http://localhost:3000

# Terminal 2
pnpm dev:api          # http://localhost:4000
```

Health check: `http://localhost:4000/api/v1/health`

---

## Environment

Create `.env` in `apps/api`:

```env
PORT=4000
NODE_ENV=development

# Namecheap
NAMECHEAP_API_USER=
NAMECHEAP_API_KEY=
NAMECHEAP_USERNAME=
NAMECHEAP_CLIENT_IP=
NAMECHEAP_BASE_URL=https://api.namecheap.com/xml.response

# Swychr
SWYCHR_CLIENT_ID=
SWYCHR_CLIENT_SECRET=
SWYCHR_BASE_URL=https://auth.swychr.com

# SMTP
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
```

---

## API Overview (`/api/v1`)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/domains/search` | GET | Multi-TLD availability |
| `/domains/register` | POST | Live registration |
| `/domains/whois/lookup` | GET | RDAP / WHOIS |
| `/tools/is-wp` | GET | WordPress & stack detector |
| `/tools/dns-lookup` | GET | DNS records |
| `/tools/ssl-checker` | GET | Certificate inspector |
| `/users/me` | GET | Profile + wallet |
| `/users/wallet/topup` | POST | Wallet top-up |
| `/users/wallet/pay` | POST | Pay with balance |
| `/users/wallet/auto-debit` | PUT | Toggle auto-renewal |
| `/payments/create-direct-payment` | POST | Mobile Money collection |
| `/payments/webhook` | POST | Settlement callback |
| `/rentals/create` | POST | Staging lease |
| `/rentals/convert` | POST | Convert lease → registration |
| `/health` | GET | Liveness |

---

## Legal

- [Terms and Conditions](/terms)
- [Privacy Policy](/privacy)
- [Refund & Cancellation Policy](/refund-policy)
- [UDRP Policy](/udrp)
- [Domain Registration Data Disclosure Policy](/domain-registration-data-disclosure-policy)
- [Cookie Preferences](/cookie-preferences)

---

## License

MIT — see [LICENSE](./LICENSE).

Copyright © 2026 Oneallhost.
