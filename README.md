## Commodities Dashboard

A work-in-progress dashboard for monitoring **global energy and refined product prices** with an emphasis on:

- Country-level retail/wholesale prices (gasoline, diesel, kerosene, propane/LPG, heating oil, natural gas, etc.)
- Dual-currency display (local currency + **USD in US units** like USD/gal, USD/bbl, USD/MMBtu)
- Regional rollups and “biggest movers” across North America, Europe, Asia-Pacific, Middle East, Latin America, and Africa

This repository currently ships a **local mock-data prototype**: it does not yet pull from real-time external APIs, but the structure is set up so those data feeds can be plugged in later.

---

### Tech Stack

- **Frontend**: React + TypeScript (Vite)
- **Backend**: Node.js + Express (mock data + FX and unit conversion)

---

### Project Structure

- `frontend/` – Vite React app that renders:
  - A price table with:
    - Country
    - Product
    - Local price (`localCurrency` + native units, e.g., CAD/L, KRW/L)
    - USD equivalent in **US units** (e.g., USD/gal, USD/bbl, USD/MMBtu)
    - 1‑day percentage change
  - Filters for region, country, and product type (Crude, Gasoline, Diesel, Kerosene, Propane, LPG, Heating Oil, Natural Gas, Jet Fuel, Other)
  - A right-hand panel with regional summaries and top movers
  - A bottom ticker showing the biggest daily moves

- `backend/` – Express API that serves:
  - `/api/products` – full product list with:
    - `localPrice`, `localCurrency`, `unit`
    - `priceUsd`, `usdUnit` (converted to “freedom units” where possible)
    - `changePct1D`
  - `/api/regions` – region summaries and top mover per region
  - `/api/ticker` – biggest movers for the ticker
  - `/api/fx` – FX rates used for conversion

---

### Getting Started

#### 1. Prerequisites

- Node.js 18+ and npm installed

#### 2. Install dependencies

From the project root:

```bash
cd backend
npm install

cd ../frontend
npm install
```

#### 3. Run the backend API

From the `backend` directory:

```bash
cd backend
node index.js
```

This starts the API on `http://localhost:4000`.

#### 4. Run the frontend

In a second terminal, from the `frontend` directory:

```bash
cd frontend
npm run dev
```

Vite will print a URL, typically `http://localhost:5173/`. Open that in your browser.

You should see:

- A table of global products and prices
- Local prices in native units
- USD equivalents converted into US units (e.g., Canadian kerosene as **CAD/L** alongside **USD/gal**)

---

### Notes on Conversions

The backend performs:

- **FX conversion** from local currencies into USD using a static FX table (for now).
- **Unit conversion** into US standards:
  - `/L` → `/gal` using 3.78541 L/gal
  - `/GJ` and `/therm` → `/MMBtu`
  - `/MT`, `/kg`, and cylinder sizes (e.g., `/13kg`, `/14.2kg`) → `/gal` using approximate densities by product type

These are **approximate** and intended for high-level comparison, not settlement-grade valuation.

---

### Next Steps / Ideas

- Replace static mock data with:
  - Public data sources (EIA, FRED, etc.)
  - Commercial price feeds and internal company data
- Add time series history and charts per product/country
- Add alert rules (e.g., “alert when diesel in Korea > X USD/gal or moves > Y% in 24h”)
- Add authentication and multi-user layouts

