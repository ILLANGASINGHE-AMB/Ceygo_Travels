import fs from "fs";
import path from "path";
import type { CmsDatabase } from "@/types/cms";
import { createDefaultDatabase } from "@/lib/default-data";
import {
  getSupabaseAdminClient,
  isSupabaseServerConfigured,
} from "@/lib/supabase/server";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

export function getPersistenceMode(): "supabase" | "local" {
  return isSupabaseServerConfigured() ? "supabase" : "local";
}

function mergeSettingsWithDefaults(
  defaults: CmsDatabase["settings"],
  incoming?: Partial<CmsDatabase["settings"]>
): CmsDatabase["settings"] {
  const merged = { ...defaults, ...(incoming ?? {}) };
  merged.pageCopy = {
    home: { ...defaults.pageCopy.home, ...(incoming?.pageCopy?.home ?? {}) },
    tours: { ...defaults.pageCopy.tours, ...(incoming?.pageCopy?.tours ?? {}) },
    about: { ...defaults.pageCopy.about, ...(incoming?.pageCopy?.about ?? {}) },
    tailorMade: {
      ...defaults.pageCopy.tailorMade,
      ...(incoming?.pageCopy?.tailorMade ?? {}),
    },
    outbound: {
      ...defaults.pageCopy.outbound,
      ...(incoming?.pageCopy?.outbound ?? {}),
    },
    contact: {
      ...defaults.pageCopy.contact,
      ...(incoming?.pageCopy?.contact ?? {}),
    },
    global: {
      ...defaults.pageCopy.global,
      ...(incoming?.pageCopy?.global ?? {}),
    },
    legal: { ...defaults.pageCopy.legal, ...(incoming?.pageCopy?.legal ?? {}) },
  };

  if (Array.isArray(merged.socialLinks)) {
    merged.socialLinks = merged.socialLinks.map((item) => {
      const p = item.platform.trim().toLowerCase();
      const u = item.url.trim().replace(/\/+$/, "");
      if (p === "facebook" && (u === "https://facebook.com" || u === "https://www.facebook.com")) {
        return {
          ...item,
          url: "https://www.facebook.com/profile.php?id=61576832221853",
        };
      }
      if (p === "instagram" && (u === "https://instagram.com" || u === "https://www.instagram.com")) {
        return {
          ...item,
          url: "https://www.instagram.com/ceygo_travels",
        };
      }
      return item;
    });
  }

  return merged;
}

function ensureLocalStore(): CmsDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createDefaultDatabase();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), "utf-8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<CmsDatabase>;
    const defaults = createDefaultDatabase();
    const mergedSettings = mergeSettingsWithDefaults(
      defaults.settings,
      parsed.settings
    );

    // Ensure Outbound Tours tab is included in header navigation for existing stores
    const navItems = Array.isArray(mergedSettings.customNavItems)
      ? [...mergedSettings.customNavItems]
      : [...defaults.settings.customNavItems];
    if (!navItems.some((item) => item.href === "/outbound-tours")) {
      const tailorIdx = navItems.findIndex((item) => item.href === "/tailor-made");
      const contactIdx = navItems.findIndex((item) => item.href === "/contact");
      const insertAt =
        tailorIdx >= 0
          ? tailorIdx + 1
          : contactIdx >= 0
          ? contactIdx
          : navItems.length;
      navItems.splice(insertAt, 0, {
        label: "Outbound Tours",
        href: "/outbound-tours",
        enabled: true,
      });
      mergedSettings.customNavItems = navItems;
    }

    return {
      settings: mergedSettings,
      tours: parsed.tours ?? defaults.tours,
      testimonials: parsed.testimonials ?? defaults.testimonials,
      gallery: parsed.gallery ?? defaults.gallery,
      faqs: parsed.faqs ?? defaults.faqs,
      credentials: parsed.credentials ?? defaults.credentials,
      inquiries: parsed.inquiries ?? defaults.inquiries,
      tailorMadeRequests:
        parsed.tailorMadeRequests ?? defaults.tailorMadeRequests,
      outboundRequests: parsed.outboundRequests ?? defaults.outboundRequests,
      users:
        parsed.users && parsed.users.length > 0 ? parsed.users : defaults.users,
    };
  } catch {
    const fallback = createDefaultDatabase();
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), "utf-8");
    return fallback;
  }
}

function writeLocalStore(db: CmsDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf-8");
  fs.renameSync(tmpPath, STORE_PATH);
}

/**
 * Reads the complete CMS database.
 * Automatically syncs with Supabase PostgreSQL when configured,
 * or falls back seamlessly to persistent local JSON storage.
 */
export async function getDatabase(): Promise<CmsDatabase> {
  const supabase = getSupabaseAdminClient();
  if (!supabase) {
    return ensureLocalStore();
  }

  try {
    const localFallback = createDefaultDatabase();
    const [
      settingsRes,
      toursRes,
      testimonialsRes,
      galleryRes,
      faqsRes,
      credentialsRes,
      inquiriesRes,
      tailorRes,
    ] = await Promise.all([
      supabase.from("site_settings").select("data").eq("id", "primary").maybeSingle(),
      supabase.from("tours").select("*").order("sort_order", { ascending: true }),
      supabase.from("testimonials").select("*").order("sort_order", { ascending: true }),
      supabase.from("gallery_items").select("*").order("sort_order", { ascending: true }),
      supabase.from("faqs").select("*").order("sort_order", { ascending: true }),
      supabase.from("credentials").select("*").order("sort_order", { ascending: true }),
      supabase.from("inquiries").select("*").order("created_at", { ascending: false }),
      supabase
        .from("tailor_made_requests")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (settingsRes.error && toursRes.error) {
      return ensureLocalStore();
    }

    const tours =
      toursRes.data && toursRes.data.length > 0
        ? toursRes.data.map((r) => ({
            id: r.id,
            slug: r.slug,
            title: r.title,
            shortDescription: r.short_description,
            overview: r.overview,
            idealFor: r.ideal_for ?? "",
            category: r.category,
            durationDays: r.duration_days,
            durationLabel: r.duration_label,
            startingPrice: r.starting_price,
            currency: r.currency ?? "USD",
            priceNote: r.price_note ?? "",
            coverImage: r.cover_image,
            galleryImages: r.gallery_images ?? [],
            featured: Boolean(r.featured),
            status: r.status,
            highlights: r.highlights ?? [],
            specifications: r.specifications ?? [],
            itinerary: r.itinerary ?? [],
            destinations: r.destinations ?? [],
            options: r.options ?? [],
            activities: r.activities ?? [],
            inclusions: r.inclusions ?? [],
            exclusions: r.exclusions ?? [],
            seo: r.seo ?? {},
            sortOrder: r.sort_order ?? 0,
            createdAt: r.created_at,
            updatedAt: r.updated_at,
          }))
        : localFallback.tours;

    return {
      settings: settingsRes.data?.data
        ? mergeSettingsWithDefaults(localFallback.settings, settingsRes.data.data)
        : localFallback.settings,
      tours,
      testimonials:
        testimonialsRes.data?.map((r) => ({
          id: r.id,
          name: r.name,
          location: r.location,
          rating: r.rating,
          quote: r.quote,
          tourName: r.tour_name ?? "",
          sourcePermission: r.source_permission ?? "",
          published: Boolean(r.published),
          sortOrder: r.sort_order ?? 0,
          createdAt: r.created_at,
        })) ?? localFallback.testimonials,
      gallery:
        galleryRes.data?.map((r) => ({
          id: r.id,
          title: r.title,
          category: r.category,
          imageUrl: r.image_url,
          altText: r.alt_text,
          caption: r.caption ?? "",
          featured: Boolean(r.featured),
          sortOrder: r.sort_order ?? 0,
          createdAt: r.created_at,
        })) ?? localFallback.gallery,
      faqs:
        faqsRes.data?.map((r) => ({
          id: r.id,
          question: r.question,
          answer: r.answer,
          page: r.page,
          category: r.category,
          published: Boolean(r.published),
          sortOrder: r.sort_order ?? 0,
        })) ?? localFallback.faqs,
      credentials:
        credentialsRes.data?.map((r) => ({
          id: r.id,
          title: r.title,
          issuer: r.issuer,
          description: r.description,
          documentUrl: r.document_url ?? "",
          status: r.status,
          published: Boolean(r.published),
          sortOrder: r.sort_order ?? 0,
        })) ?? localFallback.credentials,
      inquiries:
        inquiriesRes.data?.map((r) => ({
          id: r.id,
          referenceCode: r.reference_code,
          name: r.name,
          email: r.email,
          phone: r.phone ?? "",
          country: r.country ?? "",
          subject: r.subject ?? "",
          tourSlug: r.tour_slug ?? "",
          tourTitle: r.tour_title ?? "",
          message: r.message,
          status: r.status,
          adminNotes: r.admin_notes ?? "",
          createdAt: r.created_at,
          updatedAt: r.updated_at,
        })) ?? localFallback.inquiries,
      tailorMadeRequests:
        tailorRes.data?.map((r) => ({
          id: r.id,
          referenceCode: r.reference_code,
          arrivalDate: r.arrival_date,
          departureDate: r.departure_date,
          totalNights: r.total_nights,
          adults: r.adults,
          children: r.children,
          infants: r.infants,
          totalTravelers: r.total_travelers,
          interests: r.interests,
          accommodationType: r.accommodation_type,
          budgetAmount: r.budget_amount,
          budgetCurrency: r.budget_currency,
          transportPreference: r.transport_preference ?? "",
          mealPlan: r.meal_plan ?? "",
          guideLanguage: r.guide_language ?? "English",
          requestedActivities: r.requested_activities ?? [],
          preferredContact: r.preferred_contact,
          name: r.name,
          email: r.email,
          phone: r.phone,
          country: r.country,
          specialRequirements: r.special_requirements ?? "",
          status: r.status,
          adminNotes: r.admin_notes ?? "",
          createdAt: r.created_at,
          updatedAt: r.updated_at,
        })) ?? localFallback.tailorMadeRequests,
      outboundRequests: ensureLocalStore().outboundRequests,
      users: ensureLocalStore().users,
    };
  } catch {
    return ensureLocalStore();
  }
}

export async function saveDatabase(db: CmsDatabase): Promise<void> {
  // Always persist locally for instant resilience & backup
  writeLocalStore(db);

  const supabase = getSupabaseAdminClient();
  if (!supabase) return;

  try {
    await supabase.from("site_settings").upsert({
      id: "primary",
      data: db.settings,
      updated_at: new Date().toISOString(),
    });
  } catch {
    // Local fallback already persisted
  }
}

export async function mutateDatabase<T>(
  mutator: (db: CmsDatabase) => T | Promise<T>
): Promise<T> {
  const db = await getDatabase();
  const result = await mutator(db);
  await saveDatabase(db);
  return result;
}
