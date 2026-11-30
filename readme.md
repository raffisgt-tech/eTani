# 🌶️ eTani — Agricultural Price & Market Intelligence

> Know the fair market price, calculate net profit after real transport costs, and find verified buyers.

🔗 **Live demo:** [etani.vercel.app](https://etani.vercel.app)

eTani is a prototype built for the **GDGoC ITB 2026** competition. It is a web app for **crowdsourced food price intelligence** for the farming hubs of **Indonesia**. Prices are collected from community reports and filtered with **IQR** statistics so they aren't distorted. The result helps farmers decide *where* to sell their harvest based on **net return** (actual profit), not just the highest offered price.

> ⚠️ **Demo data.** All data (prices, farmers, buyers, news) is static seed data in `src/data/seed.ts`. There is no backend, and none of the numbers come from real sources.

---
## 📸 Preview

![eTani Preview](docs/preview.png)

---

## ✨ Key Features

| Feature | Description |
| --- | --- |
| **Price Dashboard** | Price ticker, commodity table with 7-day sparklines, ▲/▼ change indicators, and source and freshness labels. |
| **Commodity Detail** | Large price display, chart with timeframes (1D, 7D, 1M, 1Y), Community vs PIHPS vs Bapanas comparison, IQR outlier notice, and price history. |
| **Create Harvest Listing** | Step-by-step form for farmers, with a live market price hint under the price field. |
| **Match Results** | Matching buyers ranked by *net return*, with a gross, transport, and net breakdown. Compare up to 3 buyers. |
| **Buyer Market** | Buyers post their needs and browse a filterable table of matching farmers. |
| **Fair Price Calculator** | Results update live, with no "Calculate" button. |
| **Market News & Policy** | News and policy feed (reference prices, logistics, weather, farmer guides) with detail pages. |
| **Price Reporting (Volunteers)** | Quick price entry, shown as a bottom sheet on mobile. |
| **States Sheet** | Examples of *empty*, *loading*, *error*, and *low-data* states. |

---

## 🧠 Core Logic

All domain logic lives in `src/lib/` as pure functions, with no AI/LLM involved.

### 1. IQR Filter and Community Price (`lib/iqr.ts`)
- Community price = **median** of reports that pass the IQR filter (1.5 × IQR fence).
- If IQR = 0, a ±15% band around the median is used instead.
- Outliers are hidden by default and can be revealed with a *Show* toggle.
- If valid samples fall below **4** (`MIN_COMMUNITY_SAMPLES`), the price **falls back** to an official benchmark (PIHPS or Bapanas) and is flagged as *low-data*.
- Every price shows its source and freshness, e.g. `Komunitas · n=12 · 2 jam lalu`.

### 2. Net Return (`lib/matching.ts`)

```
Net Return = (Offered Price × Volume) − Logistics Cost
Logistics Cost = trips × (distance × rate per km + loading fee)
trips = ceil(volume / vehicle capacity)
```

Buyers can set their own transport rate and loading fee (`customTransportCostPerRit`, `customLoadingFee`).

### 3. Farmer-to-Buyer Matching (`matchRequests`)
A buyer request qualifies only if it meets all **5 rules**:

1. Same commodity
2. Listing grade ≥ buyer's minimum grade
3. Harvest volume falls within the buyer's demand range
4. Distance ≤ `MAX_DISTANCE_KM`
5. Harvest date ≤ buyer's needed-by date

Results are ranked by **highest net return**, not highest offered price. If the highest bidder isn't the best option because of transport costs, a **margin warning** is shown.

---

## ⚙️ Configuration

Constants are defined in `src/config.ts`:

| Constant | Value | Description |
| --- | --- | --- |
| `PILOT_REGION` | Kabupaten Brebes | Pilot region |
| `MAX_DISTANCE_KM` | 120 | Maximum matching distance |
| `VEHICLE_CAPACITY_KG` | 1000 | Capacity per trip (pick-up truck) |
| `TRANSPORT_RATE_PER_KM` | Rp 3,000 | Transport rate per km |
| `BASE_LOADING_FEE` | Rp 208,000 | Loading and handling fee per trip |
| `MIN_COMMUNITY_SAMPLES` | 4 | Minimum community samples |

---

## 🧰 Tech Stack

- **React 19** + **TypeScript**
- **Vite** as the build tool
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Motion** for animation, **Lucide React** for icons
- Fonts: Baloo 2, Nunito, Open Sans, JetBrains Mono (Google Fonts)
- State: React Context (`ETaniContext`), no backend, no router library (state-based navigation)
- Deployed on **Vercel**

---

## 🚀 Running Locally

**Prerequisites:** Node.js 18 or newer.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (http://localhost:3000)
npm run dev

# 3. Production build
npm run build

# 4. Preview the build
npm run preview

# 5. Type check
npm run lint
```

> The app makes **no AI/LLM calls**, so `GEMINI_API_KEY` in `.env.example` is not required to run it.

---

## 📁 Project Structure

```
eTani/
├── design/                  # HTML mockups for each screen + prompt.txt (original brief)
├── public/assets/           # Static assets
├── src/
│   ├── assets/images/       # Illustrations (harvest, logistics, volunteers, etc.)
│   ├── components/
│   │   ├── Layout.tsx       # Header, ticker, bottom nav, role switcher
│   │   ├── QuickEntryForm.tsx
│   │   └── Sparkline.tsx
│   ├── context/
│   │   └── ETaniContext.tsx # Global state, role, routing, listing/report actions
│   ├── data/seed.ts         # Seed data: commodities, reports, listings, buyers, news
│   ├── lib/
│   │   ├── iqr.ts           # iqrFilter, communityPrice
│   │   ├── matching.ts      # netReturn, matchRequests
│   │   └── format.ts        # Rupiah, percent, relative time formatting
│   ├── pages/               # HomeDashboard, CommodityDetail, BuatListing,
│   │                        # HasilRekomendasi, PasarPembeli, KalkulatorHarga,
│   │                        # KabarPasar, BeritaDetail, LaporHarga, StatesSheet
│   ├── config.ts            # Domain constants
│   ├── types.ts             # TypeScript types
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── vite.config.ts
└── package.json
```

---

## 👥 User Roles (Mock)

There is no real login. Roles are switched with the **role switcher** in the header:

- **Visitor**: browse prices and news
- **Farmer**: create harvest listings and see buyer recommendations
- **Buyer**: post demand and see matching farmers
- **Volunteer**: report market prices

---

## 🌾 Commodities in Seed Data

Red Bird's Eye Chili · Super Shallots · Tomato · Medium Rice · Curly Red Chili · Dieng Potato · Dried Shelled Corn

---

## 🎨 Design Principles

- Teal is the primary color; green is used only for "price up".
- Price changes always use **arrow + sign + color**, never color alone.
- Tabular numerals and Indonesian formatting: `Rp 48.500/kg`, `+3,2%`.
- 44px+ touch targets, responsive at 375px, 768px, and 1280px.
- Light/dark mode, `prefers-reduced-motion`, and `prefers-reduced-transparency` supported.

---

## 🚫 Out of MVP Scope

Payments, chat, auth providers, backend/database, and AI/LLM features.

---

## 📄 License

Source files carry the `SPDX-License-Identifier: Apache-2.0` header.