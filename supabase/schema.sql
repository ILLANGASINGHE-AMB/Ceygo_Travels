-- ============================================================================
-- CeyGo Travels — Production PostgreSQL Schema for Supabase
-- Includes Tables, Indexes, Row Level Security (RLS), and Storage Policies
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Admin Profiles & RBAC (linked to auth.users)
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role text not null check (role in ('admin', 'manager', 'staff')) default 'staff',
  active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Tours Catalog
create table if not exists public.tours (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  short_description text not null,
  overview text not null,
  ideal_for text not null default '',
  category text not null,
  duration_days integer not null default 5,
  duration_label text not null,
  starting_price numeric(10, 2),
  currency text not null default 'USD',
  price_note text not null default 'Per person (based on double occupancy)',
  cover_image text not null,
  gallery_images jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  status text not null check (status in ('published', 'draft', 'archived')) default 'published',
  highlights jsonb not null default '[]'::jsonb,
  specifications jsonb not null default '[]'::jsonb,
  itinerary jsonb not null default '[]'::jsonb,
  destinations jsonb not null default '[]'::jsonb,
  options jsonb not null default '[]'::jsonb,
  activities jsonb not null default '[]'::jsonb,
  inclusions jsonb not null default '[]'::jsonb,
  exclusions jsonb not null default '[]'::jsonb,
  seo jsonb not null default '{}'::jsonb,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tours_slug on public.tours(slug);
create index if not exists idx_tours_status_featured on public.tours(status, featured);

-- 3. Customer Testimonials
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text not null,
  country_flag text default '',
  rating integer not null check (rating between 1 and 5) default 5,
  quote text not null,
  tour_name text default '',
  source_permission text not null default 'Verified Guest Review',
  approval_status text not null check (approval_status in ('pending', 'approved', 'declined')) default 'pending',
  published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Gallery Items
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  image_url text not null,
  alt_text text not null,
  caption text default '',
  featured boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. FAQs
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  page text not null check (page in ('home', 'about', 'both')) default 'both',
  category text not null default 'General',
  published boolean not null default true,
  sort_order integer not null default 0
);

-- 6. Credentials & Certifications
create table if not exists public.credentials (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null,
  description text not null,
  document_url text default '',
  status text not null check (status in ('verified', 'pending')) default 'pending',
  published boolean not null default true,
  sort_order integer not null default 0
);

-- 7. General & Tour Inquiries
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  name text not null,
  email text not null,
  phone text default '',
  country text default '',
  subject text default 'General Inquiry',
  tour_slug text default '',
  tour_title text default '',
  message text not null,
  status text not null check (status in ('new', 'in_review', 'quoted', 'confirmed', 'archived')) default 'new',
  admin_notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_inquiries_status on public.inquiries(status, created_at desc);

-- 8. Tailor-Made Tour Requests
create table if not exists public.tailor_made_requests (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  arrival_date date not null,
  departure_date date not null,
  total_nights integer not null default 1,
  adults integer not null default 2,
  children integer not null default 0,
  infants integer not null default 0,
  total_travelers integer not null default 2,
  interests jsonb not null default '{"culture":25,"wildlife":25,"beaches":25,"adventure":25}'::jsonb,
  accommodation_type text not null,
  budget_amount numeric(10, 2),
  budget_currency text not null default 'USD',
  transport_preference text default '',
  meal_plan text default '',
  guide_language text default 'English',
  requested_activities jsonb not null default '[]'::jsonb,
  preferred_contact text not null default 'Email',
  name text not null,
  email text not null,
  phone text not null,
  country text not null,
  special_requirements text default '',
  status text not null check (status in ('new', 'in_review', 'quoted', 'confirmed', 'archived')) default 'new',
  admin_notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tailor_made_status on public.tailor_made_requests(status, created_at desc);

-- 8b. Outbound Tour Requests
create table if not exists public.outbound_tour_requests (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  name text not null,
  email text not null,
  country_code text not null,
  phone text not null,
  destination_country text not null,
  destination_country_code text default '',
  destination_flag text default '',
  adults integer not null default 1,
  children integer not null default 0,
  days integer not null default 5,
  travel_date date not null,
  status text not null check (status in ('new', 'in_review', 'quoted', 'confirmed', 'archived')) default 'new',
  admin_notes text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_outbound_status on public.outbound_tour_requests(status, created_at desc);

-- 9. Global Site Settings (Singleton JSON Document)
create table if not exists public.site_settings (
  id text primary key default 'primary',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.admin_profiles enable row level security;
alter table public.tours enable row level security;
alter table public.testimonials enable row level security;
alter table public.gallery_items enable row level security;
alter table public.faqs enable row level security;
alter table public.credentials enable row level security;
alter table public.inquiries enable row level security;
alter table public.tailor_made_requests enable row level security;
alter table public.site_settings enable row level security;

-- Helper function to check active admin/manager/staff role
create or replace function public.is_staff()
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.admin_profiles
    where id = auth.uid() and active = true
  );
$$;

-- Public Read Policies for Published Content
create policy "Public read published tours" on public.tours
  for select using (status = 'published');

create policy "Public read published testimonials" on public.testimonials
  for select using (published = true);

create policy "Public read gallery" on public.gallery_items
  for select using (true);

create policy "Public read published faqs" on public.faqs
  for select using (published = true);

create policy "Public read published credentials" on public.credentials
  for select using (published = true);

create policy "Public read site settings" on public.site_settings
  for select using (true);

-- Public Insert Policies for Customer Submissions
create policy "Public submit inquiry" on public.inquiries
  for insert with check (true);

create policy "Public submit tailor made" on public.tailor_made_requests
  for insert with check (true);

-- Staff Full Access Policies
create policy "Staff manage tours" on public.tours
  for all using (public.is_staff()) with check (public.is_staff());

create policy "Staff manage testimonials" on public.testimonials
  for all using (public.is_staff()) with check (public.is_staff());

create policy "Staff manage gallery" on public.gallery_items
  for all using (public.is_staff()) with check (public.is_staff());

create policy "Staff manage faqs" on public.faqs
  for all using (public.is_staff()) with check (public.is_staff());

create policy "Staff manage credentials" on public.credentials
  for all using (public.is_staff()) with check (public.is_staff());

create policy "Staff manage inquiries" on public.inquiries
  for all using (public.is_staff()) with check (public.is_staff());

create policy "Staff manage tailor made" on public.tailor_made_requests
  for all using (public.is_staff()) with check (public.is_staff());

create policy "Staff manage settings" on public.site_settings
  for all using (public.is_staff()) with check (public.is_staff());

create policy "Admins manage profiles" on public.admin_profiles
  for all using (
    exists (
      select 1 from public.admin_profiles
      where id = auth.uid() and role = 'admin' and active = true
    )
  );

-- Storage Bucket Setup (run via Supabase Dashboard or SQL)
insert into storage.buckets (id, name, public)
values ('ceygo-media', 'ceygo-media', true)
on conflict (id) do nothing;

create policy "Public view ceygo media" on storage.objects
  for select using (bucket_id = 'ceygo-media');

create policy "Staff upload ceygo media" on storage.objects
  for insert with check (bucket_id = 'ceygo-media' and public.is_staff());

create policy "Staff delete ceygo media" on storage.objects
  for delete using (bucket_id = 'ceygo-media' and public.is_staff());
