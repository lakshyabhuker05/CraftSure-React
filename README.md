# CraftSure AI – AI-Based Handicraft Authenticity Assistant for ODOP

CraftSure AI is a full-stack Next.js App Router (JavaScript) web platform supporting India's **One District One Product (ODOP)** initiative. Users can upload handicraft photographs to run local computer-vision feature extraction and similarity scoring, explore verified ODOP craft records across India on an interactive Leaflet map, view Geographical Indication (GI) reference context, download explainable PDF analysis reports, and collaborate across Buyer, Artisan, and Administrator portals.

---

## Tech Stack

- **Frontend (React.js-Dominant Architecture):** React 19 (`.jsx` modular components, React Context providers, custom hooks `useCrafts` / `useAnalytics` / `useComparison` / `useToast` / `useAuth`), Framer Motion, Lucide React, Tailwind CSS
- **Framework & API Backend:** Next.js 15 App Router (JavaScript only — no TypeScript)
- **Visualizations & Maps:** Recharts, Leaflet + OpenStreetMap
- **Computer Vision & PDF:** Sharp (pixel-level feature extraction), jsPDF (client-side PDF reports)
- **Persistence & Auth:** Local JSON database (`data/`), local disk upload storage (`public/uploads/`), `bcryptjs` password hashing + HMAC-SHA256 HTTP-only session cookies

---

## Quick Start (Windows 11 / VS Code)

1. Extract `CraftSure-AI-ODOP.zip` and open the project folder in VS Code.
2. Optionally copy `.env.example` to `.env.local` and set your own `SESSION_SECRET`.
3. Install dependencies and run the development server:

```bash
npm install
npm run dev
```

4. Open **http://localhost:3000** in your browser.

The application automatically seeds demonstration JSON records into `data/` on first run. To reset the local JSON database, run `npm run seed`.

---

## Demonstration Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Public Buyer / Researcher | `buyer@craftsure.in` | `Buyer@2026` |
| Artisan / Seller | `artisan@craftsure.in` | `Artisan@2026` |
| Administrator | `admin@craftsure.in` | `Admin@2026` |

---

## Key Features & Architecture

- **AI Handicraft Image Analysis (`lib/ai/visionEngine.js`, `/analyze`, `/analyze/[id]`):**
  - Validates JPG, JPEG, PNG, and WebP magic bytes and file size (max 8 MB).
  - Extracts 12-bin Hue histograms, dominant color swatches, Sobel edge density, Shannon texture entropy, bilateral symmetry, and 16×16 structural vectors via `sharp`.
  - Classifies results transparently as **Strong visual match**, **Possible visual match**, or **Insufficient evidence**.
  - Explicitly distinguishes **Visual Similarity**, **AI Authenticity Indicators**, **GI Reference Metadata**, and **Human Certification**.
- **ODOP Explorer & India Craft Map (`/explore`, `/explore/[slug]`, `/map`):**
  - Searchable, filterable catalog of 10+ regional crafts (Banarasi Saree, Channapatna Toys, Madhubani Painting, Blue Pottery, Pashmina Craft, Kanchipuram Silk, Saharanpur Wood Craft, Dhokra Metal Craft, Pochampally Ikat, Kolhapuri Chappal) with Leaflet map pins.
- **Role-Based Portals (`/dashboard`, `/artisan/dashboard`, `/artisan/submit`, `/admin/*`):**
  - Artisans manage profiles and submit new products with images.
  - Admins review flagged AI analyses, approve/reject submissions, manage GI references and users, and view live Recharts analytics.
- **PDF Report Export (`lib/services/pdfReport.js`):**
  - Generates downloadable PDF reports embedding the uploaded photo, analysis metrics, matching references, GI disclaimer, and limitations.

---

## Running Tests

```bash
npm test
```
