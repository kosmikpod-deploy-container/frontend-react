# KosmikPod — Frontend Control Plane (React + Vite)

Modern corporate web interface for the **KosmikPod** cloud VPS, container runtime, QRIS wallet, and AI gateway platform.

> Backend repository: [`kosmikpod-deploy-container/backend-go`](https://github.com/kosmikpod-deploy-container/backend-go)

---

## UI & Engineering Highlights

- **Custom Corporate Identity:** Precision geometric **K** SVG brand mark paired with the **KosmikPod** wordmark (`KosmikLogo.tsx`) and matching SVG favicon.
- **Pre-Login Cloud Showcase (`/`):** Orbit-inspired translucent floating navbar with expandable category mega-menu (`OrbitNavbar.tsx`), interactive control-plane preview card, and transparent IDR VPS/Container pricing tiers.
- **Galaxy Auth Experience (`/login`, `/register`):** Deep night-sky aurora layered with an HTML5 `<canvas>` multi-depth starfield (`GalaxyBackground.tsx`), respecting `prefers-reduced-motion` and including an accessible pause/play control.
- **Accessible Form Architecture:** Follows modern autofill semantics (`username`, `current-password`, `new-password`, `name`), separate login/register form identities, password visibility toggles, and deferred `:user-invalid` validation.
- **Corporate Control Plane Dashboard (`/dashboard`):** Responsive sidebar + topbar shell, real-time IDR balance indicator, 4 KPI cards, and live backend infrastructure probes (`/health`).
- **Wallet & QRIS Top-Up (`/dashboard/wallet`):** Quick-select IDR top-up form, accessible native `<dialog>` QRIS modal with 3s status polling and local sandbox simulator, plus responsive ledger history table.

---

## Tech Stack

- **Core:** React 19, TypeScript, Vite 8
- **Styling & Icons:** Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`
- **Routing & Utilities:** `react-router-dom` v7, `qrcode.react`
- **Code Quality:** `oxlint`, strict TypeScript (`tsc -b`)

---

## Local Development

```powershell
# 1. Install dependencies
npm install

# 2. (Optional) Configure external API URL for production builds
copy .env.example .env

# 3. Start Vite dev server (proxies /api, /v1, /health -> http://localhost:8080)
npm run dev
```

Open `http://localhost:5174` in your browser.

## Verification & Production Build

```powershell
npm run lint
npm run build
```

Deployable directly to **Cloudflare Pages** (`Build command: npm run build`, `Output directory: dist`, `VITE_API_BASE_URL=https://api.yourdomain.com`).
