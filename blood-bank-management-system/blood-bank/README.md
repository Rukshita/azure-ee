# 🩸 BloodBank Management System

A full-stack Blood Bank Management System built with **Next.js 14 App Router** — fully self-contained, no external database required. Deployable on **Microsoft Azure App Service (Free Plan)**.

---

## 📁 Project Structure

```
blood-bank/
├── app/
│   ├── layout.tsx             # Root layout
│   ├── globals.css            # Global design system styles
│   ├── page.tsx               # Root → redirects to /login
│   ├── Sidebar.tsx            # Navigation sidebar component
│   ├── AuthGuard.tsx          # Client-side auth guard
│   ├── login/page.tsx         # Login page
│   ├── dashboard/page.tsx     # Dashboard with stats
│   ├── donors/page.tsx        # Donor registry + form
│   ├── inventory/page.tsx     # Blood inventory + form
│   ├── requests/page.tsx      # Blood requests + form
│   ├── analytics/page.tsx     # Analytics charts
│   └── api/
│       ├── login/route.ts     # POST /api/login
│       ├── donors/route.ts    # GET/POST /api/donors
│       ├── inventory/route.ts # GET/POST /api/inventory
│       ├── requests/route.ts  # GET/POST /api/requests
│       └── analytics/route.ts # GET /api/analytics
├── lib/
│   ├── store.ts               # In-memory data store (with seed data)
│   └── auth.ts                # Hardcoded user credentials
├── next.config.mjs
├── package.json
├── tsconfig.json
├── web.config                 # Azure IIS config
└── .gitignore
```

---

## 🚀 Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Demo Credentials
| Username | Password | Role  |
|----------|----------|-------|
| admin    | admin123 | Admin |
| staff    | staff123 | Staff |

---

## ☁️ Deploying to Azure App Service (Free Plan)

### Step 1 — Build the project

```bash
npm install
npm run build
```

### Step 2 — Create Azure App Service

1. Go to [portal.azure.com](https://portal.azure.com)
2. **Create a resource → App Service**
3. Settings:
   - **Runtime stack**: Node.js 20 LTS
   - **OS**: Linux
   - **Plan**: Free (F1)
4. Click **Review + Create**

### Step 3 — Configure startup

In Azure Portal → Your App → **Configuration → General Settings**:
- **Startup command**: `npm start`

### Step 4 — Deploy via GitHub Actions (recommended)

1. Push this project to a GitHub repository
2. In Azure Portal → **Deployment Center → GitHub**
3. Authorize and select your repo + branch
4. Azure auto-generates a GitHub Actions workflow
5. Push triggers automatic deployment

### Step 4 (alternative) — Deploy via ZIP

```bash
# Build first
npm run build

# Zip the required files
zip -r deploy.zip .next/ public/ package.json next.config.mjs web.config node_modules/

# Deploy using Azure CLI
az webapp deployment source config-zip \
  --resource-group <your-rg> \
  --name <your-app-name> \
  --src deploy.zip
```

### Step 5 — Environment Variables (Azure Portal)

Go to **Configuration → Application Settings** and add:
```
NODE_ENV = production
PORT     = 8080
```

(The app works without any env vars — these are optional.)

---

## ✨ Features

- **Login** with session stored in localStorage
- **Dashboard** — live stats, inventory overview, recent requests
- **Donors** — register donors, search by name/blood group/phone
- **Inventory** — add blood units, visual stock bars, stock level indicators
- **Requests** — submit blood requests, filter by status
- **Analytics** — bar charts for inventory, donors, request breakdown

## 🛠 Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Pure CSS (no Tailwind dependency — zero build tooling required)
- In-memory store (globalThis singleton — no DB setup)
- All-in-one: frontend + backend inside one Next.js app

---

## ⚠️ Notes

- **Data resets on server restart** (in-memory store). For persistence, replace `lib/store.ts` with a DB (e.g. Azure Cosmos DB, Postgres).
- The app binds to port `8080` in production (`npm start -p 8080`) which is what Azure App Service Linux expects.
- No paid services, no external APIs, no environment variables required to run.
