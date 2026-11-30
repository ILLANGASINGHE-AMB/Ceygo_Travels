# CeyGo Travels — Official Website & Enterprise Admin Panel

Full-stack Sri Lanka & Outbound Tourism web platform built with **Next.js (App Router + TypeScript + Tailwind CSS)**, ready for **Vercel + Cloudflare + Supabase (PostgreSQL, Auth, Storage) + Inngest + Sentry + PostHog**.

## Features

- **Public Website**
  - **Home Page (`/`)**: Full-screen Hero background video with automatic network-aware fallback to still image, transparent `Logo-TP.png`, adaptive floating pill navigation bar, branded white splash & route loading screens, Why Choose Us, Statistics, Featured Tours, Tailor-Made CTA, Approved Guest Reviews (with country flags), Category-Filtered Gallery with Lightbox, FAQs, Quick Inquiry form, and Global Footer.
  - **Our Tours (`/tours` & `/tours/[slug]`)**: Search, category/duration filters, and dynamic tour detail pages (Overview, Specifications, Day-by-Day Itinerary, Destinations, Options, Inclusions/Exclusions, Gallery, Direct Tour Inquiry, and Related Tours).
  - **About Us (`/about`)**: Company story, Vision & Mission, Statistics, Credentials & Certifications, and FAQs.
  - **Tailor Made Tours (`/tailor-made`)**: Interactive custom itinerary builder with live nights & traveler calculations, 4 interest sliders, hotel tiers, multi-currency budget, and activity chips.
  - **Outbound Tours (`/outbound-tours`)**: International holiday query form with searchable country & country-code flag dropdowns and conditional Send button unlocked once all fields are complete.
  - **Contact Us (`/contact`)**: Verified Galle contact info, WhatsApp direct link, inquiry form, working hours, and embedded Google Map.
  - **Guest Feedback (`/feedback`)**: QR-accessible review form (Name, Country with flag, 5-star rating, Feedback) feeding directly into the Admin approval queue.
  - **Legal & SEO**: Privacy Policy, Terms & Conditions, Cookie Policy + Consent Banner, HTML Sitemap, dynamic `/sitemap.xml`, and `/robots.txt`.

- **Enterprise Admin Panel (`/ogyec`)**
  - **Dashboard & Scaling Console**: Live KPIs, Enterprise Stack readiness checklist, one-click public route/sitemap cache revalidation, and full JSON Backup Export & Restore.
  - **Tours & Itinerary Manager**: Add, edit, duplicate, archive, toggle Featured, upload cover images, build day-by-day itineraries, and configure per-tour SEO.
  - **Inquiries, Tailor-Made & Outbound CRM**: Workflow statuses (`new`, `in_review`, `quoted`, `confirmed`, `archived`), internal notes, quick WhatsApp/Email replies, and CSV export.
  - **Gallery & Media Uploader**: Upload images, videos, and PDFs directly to Supabase Storage (or local `/uploads/`).
  - **Reviews, FAQs & Trust**: Admin-only **Guest Feedback QR Code Studio** (printable PNG card generator + link copy) and **Approve / Decline** review moderation queue, plus FAQs, Credentials, Stats, and Value Propositions.
  - **Website Text & Copy Editor**: Full-site searchable text CMS covering every heading, subtitle, button label, footer copy, cookie banner, and legal policy.
  - **Site Settings & Scaling**: Logo/Hero media uploads (image + MP4 video), Seasonal Announcement Bar, Contact/Hours/About/Vision/Mission, Navigation Menu Builder, Global SEO, and Maintenance Mode toggle.
  - **Team & RBAC**: Role-based access control (`Admin`, `Manager`, `Staff`).

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

- **Website**: `http://localhost:3000`
- **Admin Panel**: `http://localhost:3000/ogyec`
- **Default Local Admin Login**: `admin@ceygotravels.com` / `CeyGoAdmin@2026`

## Switching to Production Supabase & Enterprise Stack

1. Copy `.env.example` to `.env.local` (or add variables in Vercel Project Settings).
2. Run `supabase/schema.sql` in your Supabase SQL Editor to create all tables, RLS policies, and the `ceygo-media` storage bucket.
3. Configure `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
4. Optionally add `NEXT_PUBLIC_SENTRY_DSN`, `NEXT_PUBLIC_POSTHOG_KEY`, `INNGEST_EVENT_KEY`, and `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.

---

Developed by [KAI Labs](https://www.kailabs.lk)
