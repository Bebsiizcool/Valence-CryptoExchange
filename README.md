# VALENCE — Crypto Exchange Frontend (HCI Prototype)

A modern, beginner-friendly cryptocurrency exchange frontend built with **React**, **Vite**, **JavaScript/JSX**, **Tailwind CSS**, **Framer Motion**, **Recharts**, **Lucide React**, and the **CoinGecko API**.

## Features

- **Editorial Landing Page (`/`)**: Interactive live BTC/ETH/SOL market preview, scrolling live market ticker, major asset overview cards with sparklines, Why Valence, How It Works, and final CTA.
- **Markets Explorer (`/markets`)**: Live CoinGecko USD market table with search, category filters (`All Markets`, `Trending`, `Gainers`, `Losers`), sorting, 7-day sparklines, loading skeletons, and detailed coin overview modal (`/coins/{id}` + `/coins/{id}/market_chart`).
- **Simulated Trading (`/trade`)**: Historical price chart (`1H`, `4H`, `1D`, `1W`, `1M`), Buy/Sell order ticket, quick balance percentages, inline validation, beginner glossary tooltips, and a mandatory **Order Confirmation Modal** before simulated execution.
- **Demo Wallet (`/wallet`)**: Live-valued simulated portfolio balance, 24h change, 7-day performance chart, asset allocation donut chart, holdings list, and educational Deposit/Withdraw modal previews.
- **Auth & Security (`/signin`, `/signup`, `/security`)**: Form-validated Sign In and Sign Up flows, password strength meter, 2FA activation simulation, login alerts, and active session management.

## Getting Started

```bash
npm install
npm run dev
```

### Optional CoinGecko API Key Configuration

Copy `.env.example` to `.env` if you want to use a CoinGecko Demo or Pro API key:

```env
VITE_COINGECKO_API_KEY=your_api_key_here
VITE_COINGECKO_API_TIER=demo
```

If no API key is configured, VALENCE uses CoinGecko's public v3 endpoint with intelligent caching (60s–120s) and graceful fallback to clearly labeled offline reference sample data if rate-limited or offline.

## Deploying to Vercel

This repo includes [vercel.json](vercel.json) so client-side React Router routes (`/markets`, `/trade`, `/wallet`, `/signin`, `/signup`, `/security`) rewrite cleanly to `/index.html`.

1. Push this project to GitHub (`.env` is ignored via `.gitignore`).
2. Import the repository on Vercel (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. Add Environment Variables in Vercel Project Settings:
   - `VITE_COINGECKO_API_KEY`
   - `VITE_COINGECKO_API_TIER` = `demo`
4. Deploy. Or deploy directly from your terminal with `npx vercel --prod`.

## HCI Prototype Scope

VALENCE is an educational Human-Computer Interaction (HCI) prototype. Real cryptocurrency transactions, blockchain wallet connections, custody, and backend authentication are intentionally out of scope.
