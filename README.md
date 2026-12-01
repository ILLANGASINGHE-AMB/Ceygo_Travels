# CeyGo Travels

A premium, cinematic travel website for personalized Sri Lankan travel experiences.

## Overview

CeyGo Travels is a full-stack editorial travel web application crafted for bespoke private holidays across Sri Lanka and outbound international destinations. Designed around a refined coastal palette and documentary-inspired motion architecture, the platform pairs an immersive public guest experience with an integrated content and inquiry management console.

## Main Features

- **Cinematic Landing Experience:** Full-bleed hero presentation with staggered editorial typography entrances, floating glass navigation, and direct social/WhatsApp quick actions.
- **Dynamic Non-Repeating Background Slideshow:** Centralized destination asset controller using Fisher-Yates bag shuffling, `localStorage` entry deduplication, and background image pre-decoding with smooth crossfades and Ken Burns motion.
- **Reversible `CeyGo` Brand Reveal Transition:** Canvas-measured SVG luminance text-mask zoom transition from live destination photography into the solid white `CeyGo` brand screen, complete with scroll-down/scroll-up triggers, browser history integration, and seamless home return.
- **Scroll-Linked Parallax & Editorial Motion:** Coordinated `requestAnimationFrame` scroll engine driving multi-depth hero parallax, upward typography mask wipes, vertical image curtain reveals, animated statistics counters, and viewport-scaled motion intensity across desktop, tablet, and mobile.
- **Curated Journey Collection & Tour Pages (`/tours` & `/tours/[slug]`):** Asymmetrical editorial showcase on the homepage plus searchable/filterable tour listings and detailed day-by-day itinerary pages with inclusions, exclusions, gallery, and direct tour inquiries.
- **Tailor-Made & Outbound Travel Planners (`/tailor-made` & `/outbound-tours`):** Interactive custom Sri Lanka itinerary builder and international holiday inquiry workflows with server-side validation and rate limiting.
- **Bespoke Travel Inquiry & Contact Experience (`/contact`):** Minimalist editorial inquiry form with inline validation, honeypot spam protection, Galle office details, and embedded map directions.
- **Editorial FAQ & Verified Guest Feedback (`/feedback`):** Accessible expandable FAQ accordion, moderated guest testimonials with country flags, and QR-accessible guest review submission.
- **Content & Inquiry Console (`/ogyec`):** Role-based management portal (`admin`, `manager`, `staff`) for tours, itineraries, inquiries, gallery uploads, guest review moderation, QR card generation, and site copy/SEO settings.

## Technology Stack

- **Framework:** Next.js 15 (App Router) & React 19
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS v4 & PostCSS
- **Icons & Utilities:** Lucide React, Zod, `qrcode`
- **Database & Storage:** Supabase (PostgreSQL + Storage) with automatic zero-config local JSON persistence fallback (`data/store.json`) for local development

## Project Structure

```text
├── .github/workflows/       # GitHub Actions CI pipeline (typecheck, lint, build)
├── data/                    # Local JSON persistence directory (store.json gitignored)
├── public/
│   ├── images/              # Brand logos, hero scenes (.webp), and tour photography
│   ├── uploads/             # Local media upload target (gitignored)
│   └── videos/              # Optional fallback hero media
├── src/
│   ├── app/                 # Next.js App Router pages, layouts, metadata, and API routes
│   │   ├── api/             # Public inquiry endpoints & authenticated admin APIs
│   │   ├── about/           # Company story, mission, and credentials
│   │   ├── contact/         # Contact page & directions
│   │   ├── feedback/        # Guest review submission page
│   │   ├── ogyec/           # Admin console & authentication UI
│   │   ├── outbound-tours/  # International travel inquiry page
│   │   ├── tailor-made/     # Custom Sri Lanka itinerary builder
│   │   └── tours/           # Tour catalog and dynamic [slug] detail pages
│   ├── components/          # Editorial sections, forms, transitions, motion, and admin tabs
│   ├── lib/                 # Scroll engine, hero controller, auth, rate limiting, and DB layer
│   └── types/               # Shared CMS and domain TypeScript definitions
├── supabase/
│   └── schema.sql           # PostgreSQL tables, RLS policies, and storage bucket setup
├── .env.example             # Documented environment variable template
├── next.config.ts           # Next.js & HTTP security headers configuration
└── package.json             # Dependencies and project scripts
```

## Local Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/ILLANGASINGHE-AMB/Ceygo_Travels.git
   cd Ceygo_Travels
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment variables:**

   Copy `.env.example` to `.env.local` and set your local values:

   ```bash
   cp .env.example .env.local
   ```

## Environment Configuration

Review `.env.example` for all supported variables:

- **Local Development:** No external cloud services are required to run locally. When `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are omitted, the application automatically persists data to `data/store.json` (excluded from Git). Set `ADMIN_INITIAL_EMAIL`, `ADMIN_INITIAL_PASSWORD`, and `ADMIN_SESSION_SECRET` in `.env.local` before initializing a fresh local store to access `/ogyec`.
- **Production Deployment:** Configure `NEXT_PUBLIC_SITE_URL`, `ADMIN_SESSION_SECRET`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_STORAGE_BUCKET` in your hosting provider's environment settings.

## Development & Production Commands

```bash
# Start local development server (http://localhost:3000)
npm run dev

# Run TypeScript static type checking
npm run typecheck

# Run ESLint code quality checks
npm run lint

# Create an optimized production build
npm run build

# Start the production server after building
npm run start
```

## Deployment

1. **Database & Storage (Supabase):**
   - Create a new Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor to provision tables, Row Level Security policies, and the `ceygo-media` storage bucket.
2. **Application Hosting (Vercel or Node.js Server):**
   - Import the `ceygo-travels` GitHub repository into Vercel (Framework Preset: **Next.js**).
   - Add the required production environment variables from `.env.example`.
   - Deploy from the `main` branch; pushes and pull requests are automatically validated by `.github/workflows/ci.yml`.

---

Developed by [KAI Labs](https://www.kailabs.lk)
