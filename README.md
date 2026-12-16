# KosmikPod — Frontend Control Plane (React + TypeScript + Vite)

[![Frontend React CI](https://github.com/kosmikpod-deploy-container/frontend-react/actions/workflows/ci.yml/badge.svg)](https://github.com/kosmikpod-deploy-container/frontend-react/actions/workflows/ci.yml)

Modern corporate web interface for **KosmikPod** — unifying cloud VPS & Docker container deployment, Sumopod QRIS wallet billing, OpenAI-compatible AI Gateway management, and Role-Based Access Control (RBAC) in a single responsive dashboard.

> **Backend Repository:** [`kosmikpod-deploy-container/backend-go`](https://github.com/kosmikpod-deploy-container/backend-go)
> **Organization Profile:** [`kosmikpod-deploy-container`](https://github.com/kosmikpod-deploy-container)

---

## Feature & Engineering Highlights (Stages 0–5 Complete)

- **Orbit-Inspired Showcase & Navigation (`/`):**
  - Translucent floating navbar morphing smoothly on scroll into a compact pill, paired with an interactive logo swap (`KosmikLogo.tsx`), staggered-letter CTA wave micro-animation, and a 3-column category mega-menu (`OrbitNavbar.tsx`).
  - Pre-login VPS/Container pricing showcase, module preview panel, and Indonesian market positioning.
- **Galaxy Auth & Quick Demo Login (`/login`, `/register`):**
  - Multi-depth HTML5 `<canvas>` animated starfield (`GalaxyBackground.tsx`) respecting `prefers-reduced-motion` with an accessible pause/play toggle.
  - Strict autofill hygiene (`username`, `current-password`, `new-password`), deferred `:user-invalid` validation feedback, password visibility toggles, and 1-click quick-fill buttons for **Admin** & **User** evaluation.
- **Adaptive Dark, Light & System Theme Engine:**
  - Zero-FOUC theme persistence (`<meta name="color-scheme">` + synchronous bootstrap script in `index.html`), Tailwind CSS v4 `@custom-variant dark`, native CSS `light-dark()`, OS `matchMedia` tracking, and cross-tab `storage` synchronization (`ThemeContext.tsx` & `ThemeControl.tsx`).
- **Role-Aware Control Plane Dashboard (`/dashboard`, `/dashboard/admin`):**
  - Live backend probe metrics (`/health`), real-time wallet balance, active AI API keys, and running container counters.
  - Dedicated **Admin Console** (`/dashboard/admin`) guarded by both route-level RBAC (`RequireAdmin`) and backend JWT role enforcement, surfacing platform KPIs and user ledgers.
- **Wallet & QRIS Sandbox Billing (`/dashboard/wallet`):**
  - Quick IDR presets, Sumopod QRIS modal powered by native `<dialog>` + `qrcode.react` (maintaining a high-contrast QR quiet zone across dark/light themes), automatic 3-second polling, local sandbox simulator, and responsive container-query ledger tables.
- **AI Gateway & Chat Playground (`/dashboard/ai`):**
  - Create & revoke hashed `sk-kosmik-*` API keys with one-time secret reveal banners and copyable OpenAI-compatible `curl` examples.
  - Interactive multi-turn Chat Playground with IME-safe `Enter` submission, per-response token & IDR cost breakdown, curated Groq/Gemini/OpenRouter catalog, and usage audit logs.
- **1-Click VPS & Docker Container Orchestrator (`/dashboard/containers`):**
  - Curated container blueprint picker (`whoami`, `nginx`, `redis`, `n8n`), slug validation, instant host port links, lifecycle controls (`Start`, `Stop`), native `<dialog>` **Live Logs** viewer, and safe confirmation modal (`autofocus` on Cancel) before permanent container deletion.

---

## Tech Stack

- **Core:** React 19, TypeScript, Vite 8
- **Styling & Icons:** Tailwind CSS v4 (`@tailwindcss/vite`), CSS `light-dark()` & container queries, `lucide-react`
- **Routing & QR Rendering:** `react-router-dom` v7, `qrcode.react`
- **Code Quality & CI:** `oxlint`, strict TypeScript (`tsc -b`), GitHub Actions CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml))

---

## Local Development

```powershell
# 1. Install dependencies
npm install

# 2. (Optional) Configure external API origin for production builds
copy .env.example .env

# 3. Start Vite dev server on http://localhost:5174
#    (automatically proxies /api, /v1, /health -> http://localhost:8080)
npm run dev
```

Demo accounts available when `backend-go` runs with `SEED_DEMO_ACCOUNTS=true`:
- **Admin:** `admin@kosmikpod.dev` / `AdminKosmik123!` (unlocks **Admin Console**)
- **User:** `user@kosmikpod.dev` / `UserKosmik123!`

---

## Verification & Production Build

```powershell
npm run lint
npm run build
```

Ready for static hosting on **Cloudflare Pages** (`Build command: npm run build`, `Output directory: dist`, environment variable `VITE_API_BASE_URL=https://api.yourdomain.com`).
