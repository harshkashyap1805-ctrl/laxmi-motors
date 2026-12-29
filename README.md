# LAXMI MOTORS — Balmerol Lubricants Platform

A full-stack automotive & industrial lubricants website and owner-controlled CMS built for **Laxmi Motors** (Muzaffarpur, Bihar, India), Authorised Automotive Distributor of **Balmerol Lubricants** (*Balmer Lawrie & Co. Ltd.*).

## Architecture

This monorepo implements the strict 3-service architecture:

1. **`client/`** — React 18 + Vite + Tailwind CSS + Framer Motion + GSAP + Lucide React
   - Cinematic full-screen homepage using owner-uploaded shop photographs with crossfade slideshow, slow Ken Burns zoom, GSAP parallax, and water/liquid motion transitions.
   - Searchable Balmerol catalogue with backend-powered search, category/packaging filters, and sorting.
   - Full product details page with hover/click zoom viewer, packaging variant selector, technical specifications, applications, and WhatsApp pre-filled enquiry integration.
   - About & Credentials page featuring the supplied Balmerol Authorised Distributor certificate (`1st April 2026 to 31st March 2027`).
   - Masonry shop gallery with section filtering and full-screen lightbox viewer.
   - Contact page with Call Now, WhatsApp Now, Google Maps directions link, and enquiry form.
   - Protected `/admin` owner dashboard (JWT authentication) for products, pricing, variants, inventory, enquiries, shop gallery, and distributor certificate management.

2. **`server/`** — Node.js + Express + MongoDB + Mongoose
   - REST APIs with Helmet security headers, CORS, rate limiting, JWT auth, bcryptjs password hashing, `express-validator`, and Multer image uploads.
   - Mongoose schemas for `Product`, `Admin`, `Enquiry`, and `BusinessSettings` with indexes and validation.
   - Dynamic `/sitemap.xml` and `/robots.txt` endpoints.
   - Clean dev fallback (`in-memory-fallback`) when `MONGODB_URI` is omitted or unreachable locally during development; strictly requires MongoDB + `JWT_SECRET` in production (`NODE_ENV=production`).

3. **`python-service/`** — Python 3 + FastAPI + Pydantic + Pillow
   - Secured internal microservice (`X-Service-Key` header) communicating with Express over HTTP.
   - Responsibilities: Balmerol product enrichment, category classification, specification formatting, import validation, and uploaded image metadata inspection.

## Authentic Business & Product Rules Enforced

- **No invented prices:** All seeded products start with `sellingPrice: null` and display **`Contact for Price`** until the owner enters exact prices in `/admin`.
- **No fake packaging:** Every product uses actual owner-uploaded shop photographs (`uploads/shop/`). Individual product shots can be uploaded via `/admin`.
- **No invented street address or opening hours:** Clearly marked placeholders are shown until updated by the owner in `/admin`.
- **Exact certificate validity:** Displays `1st April 2026 to 31st March 2027` exactly as shown on the supplied Balmer Lawrie & Co. Ltd. certificate.

## Quick Start (Local Development)

### 1. Environment Variables
Copy `.env.example` to `.env` at the project root and set your values:
```bash
cp .env.example .env
```
Key variables:
- `MONGODB_URI` — your MongoDB Atlas or local `mongodb://127.0.0.1:27017/laxmi_motors` URI
- `JWT_SECRET` — strong random secret string (required in production)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` — initial owner account created on first seed
- `PYTHON_SERVICE_URL` — `http://127.0.0.1:8000`
- `PYTHON_SERVICE_API_KEY` — shared secret key between Express and FastAPI

### 2. Start Express API (`server/`)
```bash
cd server
npm install
npm run dev
```
API runs at `http://localhost:5000` (health check: `GET /api/health`).

To explicitly run the seed script against MongoDB:
```bash
npm run seed
```

### 3. Start Python FastAPI Microservice (`python-service/`)
```bash
cd python-service
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Docs available at `http://localhost:8000/docs`.

### 4. Start React Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```
App runs at `http://localhost:5173`. Vite proxies `/api` and `/uploads` to `http://localhost:5000`.

### 5. Owner Admin Portal
Navigate to `http://localhost:5173/admin` and sign in using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` configured in `.env`.

> **Development note:** If `ADMIN_PASSWORD` is not set in `.env` during local dev, the server initializes a dev seed password (printed as a warning in the server console). Always set a strong unique password in `.env` before deploying.

## Production Build & Deployment

1. **Database:** Create a free/production cluster on **MongoDB Atlas** and set `MONGODB_URI`.
2. **Backend (`server/`):** Deploy to Render, Railway, or a VPS with `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLIENT_URL`, `PUBLIC_SITE_URL`, `PYTHON_SERVICE_URL`, and `PYTHON_SERVICE_API_KEY`.
3. **Python Service (`python-service/`):** Deploy as a private/internal web service (using the included `Dockerfile`) with `PYTHON_SERVICE_API_KEY` matching the Express server.
4. **Frontend (`client/`):**
   ```bash
   cd client
   npm run build
   ```
   Deploy `dist/` to Vercel or Netlify with `VITE_API_URL` pointing to your deployed Express API origin.

## Pre-Seeded Verified Balmerol Inventory

Based on the owner's uploaded shop photographs and official Balmer Lawrie / Balmerol sources:
- Balmerol Race 4T 20W-40 (900 ml, 1 L)
- Balmerol Ultima Plus 15W-40 CI-4 Plus (1 L, Drum)
- Balmerol HP 80W-90 Gear Oil GL-4 (Drum)
- Balmerol HP 90 Gear Oil GL-4 (Drum)
- Balmerol CNG Universal 20W-50
- Balmerol CPRB 15W-40 CF-4
- Balmerol PRD Plus 20W-40 CF-4
- Balmerol HP Plus Heavy Duty Gear Oil
- Balmerol Autoplex Red Grease (1 kg carton observed)
- Balmerol MP3 (N) Multipurpose Grease (0.5 kg carton observed)
- Balmerol Autoplex Super Grease (featured on signboard)
