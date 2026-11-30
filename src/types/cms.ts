export type TourStatus = "published" | "draft" | "archived";
export type InquiryStatus = "new" | "in_review" | "quoted" | "confirmed" | "archived";
export type AdminRole = "admin" | "manager" | "staff";

export interface TourSpecification {
  label: string;
  value: string;
}

export interface TourItineraryDay {
  day: number;
  title: string;
  location: string;
  description: string;
  highlights?: string[];
}

export interface TourDestination {
  name: string;
  description: string;
}

export interface TourOption {
  name: string;
  description: string;
}

export interface TourSeo {
  metaTitle?: string;
  metaDescription?: string;
}

export interface Tour {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  overview: string;
  idealFor: string;
  category: string;
  durationDays: number;
  durationLabel: string;
  startingPrice: number | null;
  currency: string;
  priceNote: string;
  coverImage: string;
  galleryImages: string[];
  featured: boolean;
  status: TourStatus;
  highlights: string[];
  specifications: TourSpecification[];
  itinerary: TourItineraryDay[];
  destinations: TourDestination[];
  options: TourOption[];
  activities: string[];
  inclusions: string[];
  exclusions: string[];
  seo: TourSeo;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export type TestimonialApprovalStatus = "pending" | "approved" | "declined";

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  countryFlag?: string;
  rating: number;
  quote: string;
  tourName: string;
  sourcePermission: string;
  approvalStatus?: TestimonialApprovalStatus;
  published: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  altText: string;
  caption: string;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  page: "home" | "about" | "both";
  category: string;
  published: boolean;
  sortOrder: number;
}

export interface Credential {
  id: string;
  title: string;
  issuer: string;
  description: string;
  documentUrl: string;
  status: "verified" | "pending";
  published: boolean;
  sortOrder: number;
}

export interface ContactInquiry {
  id: string;
  referenceCode: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  subject: string;
  tourSlug: string;
  tourTitle: string;
  message: string;
  status: InquiryStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface TailorMadeInterests {
  culture: number;
  wildlife: number;
  beaches: number;
  adventure: number;
}

export interface TailorMadeRequest {
  id: string;
  referenceCode: string;
  arrivalDate: string;
  departureDate: string;
  totalNights: number;
  adults: number;
  children: number;
  infants: number;
  totalTravelers: number;
  interests: TailorMadeInterests;
  accommodationType: string;
  budgetAmount: number | null;
  budgetCurrency: string;
  transportPreference: string;
  mealPlan: string;
  guideLanguage: string;
  requestedActivities: string[];
  preferredContact: "Email" | "Phone Call" | "WhatsApp";
  name: string;
  email: string;
  phone: string;
  country: string;
  specialRequirements: string;
  status: InquiryStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface OutboundTourRequest {
  id: string;
  referenceCode: string;
  name: string;
  email: string;
  countryCode: string;
  phone: string;
  destinationCountry: string;
  destinationCountryCode: string;
  destinationFlag: string;
  adults: number;
  children: number;
  days: number;
  travelDate: string;
  status: InquiryStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  passwordHash: string;
  active: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface WorkingHourItem {
  days: string;
  hours: string;
}

export interface SocialLinkItem {
  platform: string;
  url: string;
}

export interface ValueProposition {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
  verifiedNote: string;
}

export interface CustomNavItem {
  label: string;
  href: string;
  enabled: boolean;
}

export interface WebsitePageCopy {
  home: {
    whyBadge: string;
    whyTitle: string;
    whySubtitle: string;
    featuredBadge: string;
    featuredTitle: string;
    featuredSubtitle: string;
    featuredViewAllCta: string;
    tailorBannerBadge: string;
    tailorBannerTitle: string;
    tailorBannerSubtitle: string;
    tailorBannerPrimaryCta: string;
    tailorBannerWhatsappCta: string;
    testimonialsBadge: string;
    testimonialsTitle: string;
    galleryBadge: string;
    galleryTitle: string;
    gallerySubtitle: string;
    faqBadge: string;
    faqTitle: string;
    inquiryBadge: string;
    inquiryTitle: string;
    inquirySubtitle: string;
    inquiryFormTitle: string;
    inquirySubmitLabel: string;
  };
  tours: {
    heroTitle: string;
    heroSubtitle: string;
    benefit1Title: string;
    benefit1Desc: string;
    benefit2Title: string;
    benefit2Desc: string;
    benefit3Title: string;
    benefit3Desc: string;
    ctaTitle: string;
    ctaSubtitle: string;
    ctaButtonLabel: string;
  };
  about: {
    heroTitle: string;
    heroSubtitle: string;
    visionTitle: string;
    missionTitle: string;
    whyTitle: string;
    credentialsBadge: string;
    credentialsTitle: string;
    faqTitle: string;
    ctaTitle: string;
    ctaSubtitle: string;
    ctaPrimaryLabel: string;
    ctaSecondaryLabel: string;
  };
  tailorMade: {
    heroBadge: string;
    heroTitle: string;
    heroSubtitle: string;
  };
  outbound: {
    heroBadge: string;
    heroTitle: string;
    heroSubtitle: string;
    card1Title: string;
    card1Desc: string;
    card2Title: string;
    card2Desc: string;
    card3Title: string;
    card3Desc: string;
  };
  contact: {
    heroTitle: string;
    heroSubtitle: string;
    channelsTitle: string;
    whatsappCtaLabel: string;
    hoursTitle: string;
    formTitle: string;
    formSubtitle: string;
    formSubmitLabel: string;
    mapTitle: string;
    mapButtonLabel: string;
  };
  global: {
    footerExploreHeading: string;
    footerContactHeading: string;
    footerHoursHeading: string;
    footerWhatsappLabel: string;
    footerCopyrightSuffix: string;
    floatingWhatsappLabel: string;
    cookieMessage: string;
    cookieEssentialLabel: string;
    cookieAcceptLabel: string;
    maintenanceTitle: string;
    maintenanceMessage: string;
  };
  legal: {
    privacyTitle: string;
    privacyBody: string;
    termsTitle: string;
    termsBody: string;
    cookiePolicyTitle: string;
    cookiePolicyBody: string;
  };
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  logoUrl: string;
  heroImageUrl: string;
  heroVideoUrl: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementLink: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  mapEmbedUrl: string;
  mapDirectionsUrl: string;
  workingHours: WorkingHourItem[];
  socialLinks: SocialLinkItem[];
  aboutHeading: string;
  aboutDescription: string;
  establishedYear: string;
  vision: string;
  mission: string;
  whyChooseUs: ValueProposition[];
  stats: StatItem[];
  seoTitleTemplate: string;
  seoDefaultDescription: string;
  seoKeywords: string;
  maintenanceMode: boolean;
  analyticsPosthogEnabled: boolean;
  sentryEnabled: boolean;
  customNavItems: CustomNavItem[];
  footerDescription: string;
  pageCopy: WebsitePageCopy;
  updatedAt: string;
}

export interface CmsDatabase {
  settings: SiteSettings;
  tours: Tour[];
  testimonials: Testimonial[];
  gallery: GalleryItem[];
  faqs: FaqItem[];
  credentials: Credential[];
  inquiries: ContactInquiry[];
  tailorMadeRequests: TailorMadeRequest[];
  outboundRequests: OutboundTourRequest[];
  users: AdminUser[];
}
