# ⚜️ Qrly Studio — Premium Dynamic QR Profile Builder

**Qrly** is a high-end dynamic QR digital business card and link-in-bio SaaS platform tailored for creators, executives, and designers. Built with a focus on editorial aesthetics, lightning-fast navigation, and actionable telemetry, Qrly empowers users to manage their unified digital identity through a single **Master QR Code**.

---

## ✨ Features That Win Judges Over

### 1. 🎴 The Master QR Code Model
Instead of creating and managing dozens of confusing static links, users get **one Master QR Code** that acts as their dynamic profile. The QR destination points to a hosted micropage (`/p/[userId]`) where the public can scan and view their links.

### 2. 🎨 Live "Bio Data" Customizer & Theme Engine
- Customize profile details (Name, Public Email, Bio description) and see changes **instantly** in the desktop phone preview simulator mockup.
- Pick from **4 curated visual themes**:
  - 🍾 **Champagne**: Sleek sand tone layout with rich editorial serif headings.
  - 🕶️ **Obsidian**: Dark-mode minimalist structure.
  - 📄 **Classic**: Modern crisp paper look.
  - 🏆 **Warm Gold**: Luxurious gold highlights.

### 3. 📂 Dynamic Links Deck
- Build a curated link deck containing up to **10 custom links** (e.g. Portfolio, Instagram, GitHub, LinkedIn, WhatsApp, UPI Payments).
- Add, sort, and delete links instantly. Dashboard alert cards keep users inside optimal layout ranges (warns if links < 2 or > 10).

### 4. ⚡ Zero-Latency Scanning Laser Sweep Animation
- Scanners are greeted with a beautiful fullscreen **decoding sweep animation overlay** upon landing. A gold laser line sweeps down the virtual scanner frame before revealing the profile, simulating an actual data decryption flow.

### 5. 📎 Float-Action Clipboard Sharing
- Floating top action bubble allows users to click and copy the public profile link immediately. A custom animated **Toast Alert** pops up at the top confirming: `✓ Link copied to clipboard`.

### 6. 📊 Actionable Scan Telemetry & Recharts Charts
- **Total Card Views** and **Today's Scans** counter cards.
- **Scans Tracking Timeline Chart**: Last 7 days scans trend sparkline area charts.
- **Scans Device Breakdown Pie Chart**: Interactive device type division percentages (Mobile vs. Desktop vs. Tablet) to monitor where traffic originates.

---

## 🛠️ The Tech Stack

- **Core Framework**: [Next.js](https://nextjs.org) (App Router, Tailwind CSS, Turbopack, Recharts, QRCode.react, jsPDF)
- **Backend Service**: [Supabase](https://supabase.com) (PostgreSQL Database, Auth, Storage, Row-Level Security)
- **Deployment**: [Vercel](https://vercel.com)

---

## 🚀 Installation & Local Development

### 1. Clone the project and install packages:
```bash
git clone <your-repo-url>
cd qrly
npm install
```

### 2. Configure Supabase Schema Migrations:
Create a new SQL Query inside your Supabase project dashboard's SQL Editor and copy-paste the SQL queries inside [supabase_schema.sql](supabase_schema.sql) file. 

This sets up:
- Safe, non-destructive `profiles`, `qr_codes`, `qr_scans`, and `qr_links` tables.
- Trigger functions to auto-generate a profile card upon first user signup.
- Type-safe **Row Level Security (RLS)** policy rules for storage buckets and user tables.

### 3. Setup your Environment Variables:
Rename `.env.example` or create a `.env.local` file inside the root folder:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-public-key
```

### 4. Boot up development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to access the application login dashboard.

---

## 🌐 Production Vercel Hosting

### Step A: Push to GitHub
```bash
git init
git add .
git commit -m "feat: publish project build release"
git remote add origin <your-github-repo-url>
git branch -M main
git push -u origin main
```

### Step B: Link Vercel Dashboard
1. Go to **[Vercel](https://vercel.com)**, click **"Add New"** → **"Project"**, and select the imported repository.
2. In the **Environment Variables** panel, insert `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Click **Deploy**.

### Step C: Redirect Configuration Setup
1. In your Vercel project settings, copy the production deployment URL (e.g. `https://qrly-project.vercel.app`).
2. Go to **Supabase Dashboard** → **Authentication** → **URL Configuration** and add your Vercel URL to the **Redirect URLs** list:  
   `https://<your-vercel-domain>/auth/callback`
