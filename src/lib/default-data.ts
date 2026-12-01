import crypto from "crypto";
import type { CmsDatabase } from "@/types/cms";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, originalHash] = stored.split(":");
  if (!salt || !originalHash) return false;
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return crypto.timingSafeEqual(
    Buffer.from(derived, "hex"),
    Buffer.from(originalHash, "hex")
  );
}

export function createDefaultDatabase(): CmsDatabase {
  const now = new Date().toISOString();

  return {
    settings: {
      brandName: "CeyGo Travels",
      tagline: "Discover the Pearl of the Indian Ocean.",
      logoUrl: "/images/logo-tp.png",
      heroImageUrl: "/images/hero-bg.png",
      heroVideoUrl: "/videos/hero-bg.mp4",
      heroHeadline: "Discover the Pearl of the Indian Ocean.",
      heroSubheadline: "Authentic Sri Lankan journeys, tailored to you.",
      heroPrimaryCta: "Explore Tours",
      heroSecondaryCta: "Tailor Made Tours",
      announcementEnabled: false,
      announcementText:
        "2026–2027 Sri Lanka Season Bookings Now Open — Craft Your Custom Island Itinerary",
      announcementLink: "/tailor-made",
      phone: "+94 77 450 6928",
      whatsapp: "94774506928",
      email: "info@ceygotravels.com",
      address: "Bangalakanda, Kahanda, Angulugaha, Galle, Sri Lanka",
      mapEmbedUrl:
        "https://www.google.com/maps?q=Angulugaha,Galle,Sri+Lanka&output=embed",
      mapDirectionsUrl:
        "https://www.google.com/maps/search/?api=1&query=Bangalakanda+Kahanda+Angulugaha+Galle+Sri+Lanka",
      workingHours: [
        { days: "Monday – Saturday", hours: "8:00 AM – 9:00 PM (IST)" },
        { days: "Sunday", hours: "Closed (24/7 On-Tour Support Available)" },
      ],
      socialLinks: [
        {
          platform: "Facebook",
          url: "https://www.facebook.com/profile.php?id=61576832221853",
        },
        {
          platform: "Instagram",
          url: "https://www.instagram.com/ceygo_travels",
        },
        { platform: "TripAdvisor", url: "https://tripadvisor.com" },
        { platform: "WhatsApp", url: "https://wa.me/94774506928" },
      ],
      aboutHeading:
        "Your Trusted Local Partner for Authentic Sri Lankan Journeys",
      aboutDescription:
        "Based in Galle on Sri Lanka's scenic southern coast, CeyGo Travels specializes in personalized, private chauffeur-guided holidays across the entire island. From ancient UNESCO World Heritage cities and mist-draped hill country tea estates to thrilling wildlife safaris and palm-fringed tropical beaches, our local experts design every itinerary around your pace, interests, and comfort.",
      establishedYear: "Galle, Sri Lanka",
      vision:
        "To be the most trusted boutique Sri Lankan travel specialist, connecting global travelers with the island's living heritage, natural wonders, and heartfelt hospitality.",
      mission:
        "To craft safe, seamless, and deeply authentic Sri Lankan journeys led by knowledgeable local guides—delivering transparent planning, responsive personal care, and unforgettable memories on every mile.",
      whyChooseUs: [
        {
          id: "why-1",
          title: "100% Personalized Itineraries",
          description:
            "Every journey is thoughtfully adapted to your travel dates, preferred pace, hotel tier, and dream experiences—never a rigid bus tour.",
          icon: "Compass",
        },
        {
          id: "why-2",
          title: "Local Chauffeur-Guides",
          description:
            "Travel comfortably in private air-conditioned vehicles with licensed Sri Lankan experts who know hidden viewpoints and local stories.",
          icon: "ShieldCheck",
        },
        {
          id: "why-3",
          title: "24/7 Dedicated Island Support",
          description:
            "From airport arrival in Colombo to your final departure transfer, our Galle-based operations team is one WhatsApp message away.",
          icon: "Headphones",
        },
        {
          id: "why-4",
          title: "Authentic Cultural & Nature Immersion",
          description:
            "Handpicked boutique stays, ethical wildlife safaris, village dining, and genuine local encounters that go beyond the guidebook.",
          icon: "Sparkles",
        },
      ],
      stats: [
        {
          id: "stat-1",
          value: "100%",
          label: "Private & Custom Tours",
          verifiedNote: "Service model guarantee",
        },
        {
          id: "stat-2",
          value: "24/7",
          label: "On-Island Traveler Support",
          verifiedNote: "Active operational coverage",
        },
        {
          id: "stat-3",
          value: "8",
          label: "UNESCO Heritage Sites Covered",
          verifiedNote: "Sri Lanka island-wide routes",
        },
        {
          id: "stat-4",
          value: "25+",
          label: "Curated Island Destinations",
          verifiedNote: "Cultural, hill, wildlife & coastal regions",
        },
      ],
      seoTitleTemplate: "%s | CeyGo Travels — Sri Lanka Tours & Tailor-Made Holidays",
      seoDefaultDescription:
        "Discover Sri Lanka with CeyGo Travels. Private chauffeur-guided cultural tours, wildlife safaris, hill country rail journeys, coastal escapes, and tailor-made itineraries.",
      seoKeywords:
        "Sri Lanka tours, CeyGo Travels, tailor made Sri Lanka holidays, Galle travel agency, Yala safari, Sigiriya tour, Ella train tour",
      maintenanceMode: false,
      analyticsPosthogEnabled: true,
      sentryEnabled: true,
      customNavItems: [
        { label: "Home", href: "/", enabled: true },
        { label: "Our Tours", href: "/tours", enabled: true },
        { label: "About Us", href: "/about", enabled: true },
        { label: "Tailor Made Tours", href: "/tailor-made", enabled: true },
        { label: "Outbound Tours", href: "/outbound-tours", enabled: true },
        { label: "Contact", href: "/contact", enabled: true },
      ],
      footerDescription:
        "Boutique Sri Lankan tour operator based in Galle, crafting authentic private journeys across UNESCO heritage cities, misty tea highlands, wildlife sanctuaries, and tropical beaches.",
      pageCopy: {
        home: {
          whyBadge: "Why Travel With Us",
          whyTitle: "Why Choose CeyGo Travels?",
          whySubtitle:
            "Thoughtfully crafted private holidays across Sri Lanka, led by our Galle-based local experts.",
          featuredBadge: "Curated Journeys",
          featuredTitle: "Featured Sri Lanka Tour Packages",
          featuredSubtitle:
            "Each itinerary is completely private and flexible—ready to adapt to your preferred dates, pace, and hotel tier.",
          featuredViewAllCta: "View All Tours",
          tailorBannerBadge: "Bespoke Island Design",
          tailorBannerTitle: "Dreaming of a Custom Sri Lanka Itinerary?",
          tailorBannerSubtitle:
            "Tell us your travel dates, group size, favorite mix of heritage, wildlife, tea highlands, and tropical beaches—and our local specialists will craft a tailor-made day-by-day proposal exclusively for you.",
          tailorBannerPrimaryCta: "Design My Tailor-Made Tour",
          tailorBannerWhatsappCta: "Chat Directly on WhatsApp",
          testimonialsBadge: "Traveler Stories",
          testimonialsTitle: "What Our Guests Say",
          galleryBadge: "Visual Showcase",
          galleryTitle: "Moments Across Sri Lanka",
          gallerySubtitle:
            "Explore highlights from ancient rock citadels, emerald highlands, wild safari plains, and golden southern coastlines.",
          faqBadge: "Travel Essentials",
          faqTitle: "Frequently Asked Questions",
          inquiryBadge: "Start Planning",
          inquiryTitle: "Ready to Discover Sri Lanka?",
          inquirySubtitle:
            "Have a question about an itinerary, seasons, hotels, or private transfers? Send us a quick message and our Galle-based team will respond promptly with personalized advice.",
          inquiryFormTitle: "Send a Quick Inquiry",
          inquirySubmitLabel: "Send Travel Inquiry",
        },
        tours: {
          heroTitle: "Our Sri Lanka Tour Packages",
          heroSubtitle:
            "Discover thoughtfully paced private tours across Sri Lanka's UNESCO heritage cities, emerald tea hills, leopard sanctuaries, and golden beaches—each ready to tailor to your style.",
          benefit1Title: "Private Chauffeur & AC Vehicle",
          benefit1Desc:
            "Never share a cramped coach. Enjoy door-to-door comfort in modern air-conditioned sedans, SUVs, or touring vans.",
          benefit2Title: "Flexible Hotel & Pace Options",
          benefit2Desc:
            "Choose boutique heritage retreats, 4-star comfort, or 5-star luxury resorts—every day can be adjusted before confirmation.",
          benefit3Title: "Transparent Local Pricing",
          benefit3Desc:
            "Direct local operations from Galle with clear inclusions, zero hidden fees, and 24/7 WhatsApp assistance throughout Sri Lanka.",
          ctaTitle: "Want to Combine Regions or Create Your Own Route?",
          ctaSubtitle:
            "Use our interactive Tailor Made Tours builder and get a bespoke itinerary from our travel designers.",
          ctaButtonLabel: "Build Custom Tour",
        },
        about: {
          heroTitle: "About CeyGo Travels",
          heroSubtitle:
            "Rooted in historic Galle, Sri Lanka — crafting private island journeys with local heart, safety, and authenticity.",
          visionTitle: "Our Vision",
          missionTitle: "Our Mission",
          whyTitle: "Why Travelers Trust CeyGo Travels",
          credentialsBadge: "Trust & Transparency",
          credentialsTitle: "Credentials & Operational Standards",
          faqTitle: "Common Questions About Traveling With Us",
          ctaTitle: "Have More Questions? Let's Talk!",
          ctaSubtitle:
            "Our Galle travel advisors are happy to help you plan every detail.",
          ctaPrimaryLabel: "Contact Us",
          ctaSecondaryLabel: "Request Tailor-Made Itinerary",
        },
        tailorMade: {
          heroBadge: "100% Bespoke Planning",
          heroTitle: "Design Your Tailor-Made Sri Lanka Journey",
          heroSubtitle:
            "Share your dates, travel style, favorite landscapes, and must-do experiences. Our Galle travel designers will craft a custom day-by-day itinerary and transparent quotation tailored specifically for you.",
        },
        outbound: {
          heroBadge: "Global Holiday Planning",
          heroTitle: "Outbound Tours & Global Getaways",
          heroSubtitle:
            "Dreaming of an overseas escape? Select your destination country, travelers, number of days, and date—and our outbound specialists will prepare a complete flights, visa, hotel, and tour quotation for you.",
          card1Title: "100+ Global Destinations",
          card1Desc:
            "Asia, Middle East, Europe, Oceania, and Americas holiday packages tailored to your dates.",
          card2Title: "End-to-End Coordination",
          card2Desc:
            "Guidance on flights, hotels, airport transfers, guided city tours, and travel documentation.",
          card3Title: "Personal CeyGo Support",
          card3Desc:
            "Direct WhatsApp & phone assistance from our Galle team from quote until your safe return home.",
        },
        contact: {
          heroTitle: "Get in Touch With CeyGo Travels",
          heroSubtitle:
            "Speak directly with our Galle-based Sri Lankan travel specialists via phone, WhatsApp, email, or the inquiry form below.",
          channelsTitle: "Direct Contact Channels",
          whatsappCtaLabel: "Message Us on WhatsApp",
          hoursTitle: "Business Working Hours",
          formTitle: "Send Us a Message",
          formSubtitle:
            "Tell us about your upcoming trip to Sri Lanka or ask any question about our tour packages.",
          formSubmitLabel: "Send Message",
          mapTitle: "Our Galle, Sri Lanka Office Location",
          mapButtonLabel: "Open in Google Maps",
        },
        global: {
          footerExploreHeading: "Explore CeyGo",
          footerContactHeading: "Contact Information",
          footerHoursHeading: "Working Hours",
          footerWhatsappLabel: "Chat on WhatsApp",
          footerCopyrightSuffix: "All rights reserved.",
          floatingWhatsappLabel: "WhatsApp Us",
          cookieMessage:
            "We use essential cookies to keep forms and navigation working smoothly, plus optional analytics to improve our Sri Lanka travel guides.",
          cookieEssentialLabel: "Essential Only",
          cookieAcceptLabel: "Accept All",
          maintenanceTitle: "We're Polishing Your Next Sri Lankan Journey",
          maintenanceMessage:
            "CeyGo Travels is undergoing brief scheduled maintenance. For urgent travel inquiries, please contact us directly by phone or email below.",
        },
        legal: {
          privacyTitle: "Privacy Policy",
          privacyBody: `1. Information We Collect
When you submit an inquiry, outbound tour query, or tailor-made tour request on CeyGo Travels, we collect only the information necessary to plan your travel experience: your name, email address, phone/WhatsApp number, country, travel dates, group size, and itinerary preferences.

2. How We Use Your Data
We use your contact and trip information exclusively to prepare personalized travel proposals, coordinate hotel and transport availability, and communicate with you via your preferred channel. We never sell or rent personal data to third parties.

3. Data Retention & Security
Submissions are stored securely with role-based administrative access controls and HTTPS encryption. You may request deletion or correction of your personal inquiry records at any time by contacting our team.`,
          termsTitle: "Terms & Conditions",
          termsBody: `1. Quotations & Indicative Pricing
Prices displayed on our website are indicative starting rates per person and may vary by travel season, hotel availability, group size, and customization requests. Final confirmed pricing is always provided in writing prior to booking confirmation.

2. Booking Confirmation & Flexibility
A tour reservation is confirmed once you approve your written itinerary and complete the agreed booking deposit. Changes requested prior to arrival will be accommodated wherever hotel and transport partners permit.

3. Travel Insurance & Visas
Travelers are responsible for holding a valid passport, required visas or Sri Lanka Electronic Travel Authorization (ETA), and comprehensive personal travel insurance covering medical care and itinerary changes.`,
          cookiePolicyTitle: "Cookie Policy",
          cookiePolicyBody: `Essential Cookies
Essential cookies keep core website features working properly—including form submissions, security protection, and administrative session authentication.

Optional Analytics Cookies
With your consent, anonymized analytics help us understand which travel guides and tour pages are most helpful to visitors so we can continually improve your experience. You may choose "Essential Only" on our cookie banner or clear browser cookies at any time.`,
        },
      },
      updatedAt: now,
    },

    tours: [
      {
        id: "tour-cultural-heritage",
        slug: "smart-and-traditions-cultural-triangle",
        title: "Smart & Traditions: Cultural Triangle Explorer",
        shortDescription:
          "Ascend the iconic Sigiriya Lion Rock, explore ancient royal capitals, and witness sacred temple rituals in Kandy.",
        overview:
          "Immerse yourself in over 2,500 years of Sri Lankan civilization. This signature heritage journey weaves together the legendary Sigiriya Rock Fortress, Polonnaruwa's ancient ruins, golden Dambulla cave shrines, and the hill capital of Kandy with authentic village hospitality.",
        idealFor:
          "History enthusiasts, cultural explorers, couples, and first-time visitors seeking Sri Lanka's iconic heritage highlights.",
        category: "Cultural & Heritage",
        durationDays: 6,
        durationLabel: "6 Days / 5 Nights",
        startingPrice: 790,
        currency: "USD",
        priceNote: "Indicative starting rate per person — customized upon inquiry",
        coverImage: "/images/tours/sigiriya.jpg",
        galleryImages: [
          "/images/tours/sigiriya.jpg",
          "/images/tours/kandy-temple.jpg",
          "/images/tours/ella-train.jpg",
        ],
        featured: true,
        status: "published",
        highlights: [
          "Sunrise ascent of UNESCO-listed Sigiriya Lion Rock Fortress",
          "Guided tour of the Golden Cave Temple of Dambulla",
          "Traditional Hiriwadunna village walk & authentic Sri Lankan lunch",
          "Sacred Temple of the Tooth Relic evening ceremony in Kandy",
          "Private air-conditioned transport with licensed English-speaking chauffeur-guide",
        ],
        specifications: [
          { label: "Duration", value: "6 Days / 5 Nights" },
          { label: "Tour Style", value: "Private Chauffeur-Guided" },
          { label: "Start / End", value: "Colombo Airport (CMB)" },
          { label: "Best Season", value: "Year-Round" },
          { label: "Pace", value: "Moderate & Comfortable" },
        ],
        itinerary: [
          {
            day: 1,
            title: "Arrival in Colombo & Transfer to Cultural Triangle",
            location: "Negombo → Sigiriya",
            description:
              "Warm airport welcome by your CeyGo Travels chauffeur-guide. Relax on a scenic drive north to Sigiriya, checking into a tranquil nature resort surrounded by tropical forest.",
            highlights: ["Airport meet & greet", "Evening leisure by the pool"],
          },
          {
            day: 2,
            title: "Sigiriya Lion Rock & Traditional Village Experience",
            location: "Sigiriya & Hiriwadunna",
            description:
              "Beat the midday sun with an early climb of the 5th-century Sigiriya fortress, admiring frescoes and panoramic jungle views. Afternoon catamaran ride and clay-pot village lunch.",
            highlights: ["Sigiriya Rock Fortress", "Village cooking demonstration"],
          },
          {
            day: 3,
            title: "Ancient City of Polonnaruwa & Minneriya Safari",
            location: "Polonnaruwa → Minneriya",
            description:
              "Cycle or drive through medieval stone palaces and Gal Vihara Buddha statues in Polonnaruwa before an afternoon 4x4 jeep safari to observe wild Sri Lankan elephants.",
            highlights: ["UNESCO Polonnaruwa ruins", "Elephant gathering safari"],
          },
          {
            day: 4,
            title: "Dambulla Cave Temple, Spice Gardens & Kandy",
            location: "Dambulla → Matale → Kandy",
            description:
              "Marvel at centuries-old murals in the Dambulla Rock Temple, discover Ceylon cinnamon and cardamom in Matale, and arrive in Kandy for a traditional cultural dance show.",
            highlights: ["Dambulla Caves", "Kandyan cultural performance"],
          },
          {
            day: 5,
            title: "Temple of the Sacred Tooth & Peradeniya Botanical Gardens",
            location: "Kandy",
            description:
              "Morning visit to the Royal Botanical Gardens of Peradeniya followed by a lakeside stroll and evening blessings ceremony at Sri Dalada Maligawa.",
            highlights: ["Temple of the Tooth Relic", "Peradeniya Orchid House"],
          },
          {
            day: 6,
            title: "Colombo City Highlights & Departure",
            location: "Kandy → Colombo / CMB Airport",
            description:
              "Enjoy a leisurely breakfast before returning toward Colombo for optional boutique shopping and a smooth transfer to Bandaranaike International Airport.",
            highlights: ["Optional Colombo city drive", "Airport departure transfer"],
          },
        ],
        destinations: [
          { name: "Sigiriya", description: "5th-century sky fortress & royal water gardens." },
          { name: "Polonnaruwa", description: "Medieval capital with masterfully carved stone temples." },
          { name: "Dambulla", description: "Sri Lanka's largest preserved cave monastery complex." },
          { name: "Kandy", description: "Last royal hill capital nestled around a serene lake." },
        ],
        options: [
          { name: "Comfort (3–4 Star)", description: "Handpicked boutique hotels with breakfast & private sedan." },
          { name: "Luxury Heritage (5 Star)", description: "Iconic architectural resorts, half-board dining & luxury SUV." },
        ],
        activities: [
          "UNESCO Heritage Guided Walks",
          "Minneriya Elephant Jeep Safari",
          "Authentic Village Catamaran & Cooking",
          "Kandyan Evening Cultural Show",
        ],
        inclusions: [
          "Private air-conditioned vehicle & fuel for entire journey",
          "Dedicated English-speaking licensed chauffeur-guide",
          "5 nights accommodation with daily breakfast",
          "Airport pickup and drop-off transfers",
          "24/7 CeyGo Travels local WhatsApp & phone support",
          "All local government taxes & highway tolls",
        ],
        exclusions: [
          "International flights and Sri Lanka ETA visa fees",
          "Lunches, dinners (unless upgraded to Half Board), and beverages",
          "Monument & national park entrance tickets (can be pre-bundled on request)",
          "Personal travel insurance and gratuities",
        ],
        seo: {
          metaTitle: "Smart & Traditions: 6-Day Sri Lanka Cultural Triangle Tour",
          metaDescription:
            "Explore Sigiriya, Polonnaruwa, Dambulla, and Kandy on a private 6-day Sri Lanka cultural tour with CeyGo Travels.",
        },
        sortOrder: 1,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "tour-hill-country-rail",
        slug: "emerald-highlands-and-scenic-rail",
        title: "Emerald Highlands & Scenic Ella Rail Journey",
        shortDescription:
          "Ride one of the world's most scenic trains across Nine Arch Bridge through misty Ceylon tea plantations and waterfalls.",
        overview:
          "Escape to Sri Lanka's cool central highlands. Taste world-famous single-estate Ceylon tea straight from colonial bungalows in Nuwara Eliya, board the iconic blue mountain train to Ella, hike Little Adam's Peak, and wake up above rolling emerald valleys.",
        idealFor:
          "Nature lovers, photographers, honeymooners, and travelers seeking cool mountain air and scenic landscapes.",
        category: "Hill Country & Nature",
        durationDays: 5,
        durationLabel: "5 Days / 4 Nights",
        startingPrice: 680,
        currency: "USD",
        priceNote: "Indicative starting rate per person — customized upon inquiry",
        coverImage: "/images/tours/ella-train.jpg",
        galleryImages: [
          "/images/tours/ella-train.jpg",
          "/images/tours/kandy-temple.jpg",
          "/images/tours/mirissa-coast.jpg",
        ],
        featured: true,
        status: "published",
        highlights: [
          "Reserved scenic train ride from Nanu Oya to Ella across the Nine Arch Bridge",
          "Guided Ceylon tea factory tour & tasting in Nuwara Eliya",
          "Sunrise hike up Little Adam's Peak & Ravana Waterfall stop",
          "Misty cloud-forest walk at Horton Plains & World's End (optional)",
        ],
        specifications: [
          { label: "Duration", value: "5 Days / 4 Nights" },
          { label: "Tour Style", value: "Private Chauffeur + Scenic Rail" },
          { label: "Start / End", value: "Colombo or Kandy" },
          { label: "Best Season", value: "Dec – Apr & Jul – Sep" },
          { label: "Pace", value: "Relaxed with Light Hikes" },
        ],
        itinerary: [
          {
            day: 1,
            title: "Colombo to Kandy — Gateway to the Hills",
            location: "Colombo → Kandy",
            description:
              "Drive into the lush hill country, stopping at a traditional spice garden before settling by Kandy Lake and visiting the Temple of the Sacred Tooth.",
          },
          {
            day: 2,
            title: "Ramboda Falls & Nuwara Eliya Tea Country",
            location: "Kandy → Nuwara Eliya",
            description:
              "Wind past cascading waterfalls and manicured tea slopes into 'Little England'. Tour a historic tea factory to witness how world-renowned Ceylon tea is crafted.",
          },
          {
            day: 3,
            title: "Iconic Hill Country Train Journey to Ella",
            location: "Nanu Oya → Ella (by Train)",
            description:
              "Board the iconic highland train as your chauffeur transfers your luggage ahead. Glide past cloud-kissed ridges, pine forests, and tea pickers to vibrant Ella.",
          },
          {
            day: 4,
            title: "Nine Arch Bridge, Little Adam's Peak & Mountain Cafe Views",
            location: "Ella",
            description:
              "Photograph the iconic stone Nine Arch Bridge in soft morning light, hike the gentle trail to Little Adam's Peak, and enjoy an afternoon Sri Lankan cooking class.",
          },
          {
            day: 5,
            title: "Ravana Falls & Scenic Return or South Coast Extension",
            location: "Ella → Colombo or Galle",
            description:
              "Pause at dramatic Ravana Falls before descending toward Colombo Airport or seamlessly extending your holiday to Sri Lanka's golden southern beaches.",
          },
        ],
        destinations: [
          { name: "Kandy", description: "Cultural heartland framed by tropical mountain ridges." },
          { name: "Nuwara Eliya", description: "Cool highland estates and colonial heritage charm." },
          { name: "Ella", description: "Bohemian mountain village famed for bridges, hikes, and vistas." },
        ],
        options: [
          { name: "Boutique Mountain View", description: "Charming valley-view chalets & reserved 2nd/1st class train seats." },
          { name: "Tea Trail Luxury", description: "Restored planter's bungalows with gourmet dining & private guide." },
        ],
        activities: [
          "Hill Country Scenic Train Ride",
          "Ceylon Tea Estate Tasting",
          "Little Adam's Peak Hike",
          "Nine Arch Bridge Photography",
        ],
        inclusions: [
          "Private chauffeur-driven vehicle throughout",
          "Pre-arranged scenic train tickets (subject to rail release)",
          "4 nights boutique hill-country stays with breakfast",
          "Guided tea plantation & factory experience",
          "24/7 CeyGo Travels on-island assistance",
        ],
        exclusions: [
          "International flights & visa",
          "Lunches and dinners",
          "Optional zip-line or Horton Plains park tickets",
        ],
        seo: {
          metaTitle: "Emerald Highlands & Ella Train Tour — 5 Days Sri Lanka",
          metaDescription:
            "Experience Kandy, Nuwara Eliya tea plantations, and the famous Nine Arch Bridge train ride to Ella with CeyGo Travels.",
        },
        sortOrder: 2,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "tour-wildlife-safari",
        slug: "wild-sri-lanka-leopard-and-elephant-safari",
        title: "Wild Sri Lanka: Yala Leopards & Udawalawe Elephants",
        shortDescription:
          "Track elusive Sri Lankan leopards, wild elephant herds, and exotic birdlife on ethical 4x4 safaris across premier national parks.",
        overview:
          "Sri Lanka boasts one of the highest densities of wild leopards in the world alongside majestic Asian elephant herds and marine giants. Crafted with experienced naturalist trackers, this wildlife expedition balances thrilling dawn game drives with luxurious safari lodges.",
        idealFor:
          "Wildlife photographers, adventure-seeking families, and nature enthusiasts.",
        category: "Wildlife & Safari",
        durationDays: 5,
        durationLabel: "5 Days / 4 Nights",
        startingPrice: 840,
        currency: "USD",
        priceNote: "Indicative starting rate per person — customized upon inquiry",
        coverImage: "/images/tours/yala-safari.jpg",
        galleryImages: [
          "/images/tours/yala-safari.jpg",
          "/images/tours/mirissa-coast.jpg",
          "/images/tours/galle-fort.jpg",
        ],
        featured: true,
        status: "published",
        highlights: [
          "Full-day & golden-hour private 4x4 safaris in Yala National Park",
          "Close encounters with wild elephants in Udawalawe National Park",
          "Visit to the Udawalawe Elephant Transit Home (ethical rehabilitation)",
          "Optional dawn whale-watching cruise off Mirissa",
        ],
        specifications: [
          { label: "Duration", value: "5 Days / 4 Nights" },
          { label: "Tour Style", value: "Private Safari Expedition" },
          { label: "Parks Covered", value: "Udawalawe & Yala National Parks" },
          { label: "Best Season", value: "Nov – Jul (Yala Block 1)" },
          { label: "Vehicle", value: "Private AC Vehicle + 4x4 Safari Jeeps" },
        ],
        itinerary: [
          {
            day: 1,
            title: "Colombo to Udawalawe Wilderness",
            location: "Colombo → Udawalawe",
            description:
              "Journey southward into the dry-zone savannah of Udawalawe. Witness orphaned baby elephants being fed at the ethical Elephant Transit Home before an evening lodge dinner.",
          },
          {
            day: 2,
            title: "Udawalawe Dawn Safari & Transfer to Yala",
            location: "Udawalawe → Tissamaharama / Yala",
            description:
              "Embark on an early-morning 4x4 jeep safari amid sweeping grasslands and reservoirs brimming with elephants, water buffalo, and peacocks. Continue to your Yala safari lodge.",
          },
          {
            day: 3,
            title: "Yala National Park Leopard Tracking Safaris",
            location: "Yala National Park",
            description:
              "Set out at first light with a seasoned tracker to seek Sri Lankan leopards, sloth bears, spotted deer, and vibrant kingfishers across Yala's coastal scrub and rocky outcrops.",
          },
          {
            day: 4,
            title: "Southern Coast Retreat & Galle Fort Sunset",
            location: "Yala → Mirissa / Galle",
            description:
              "Transition from wilderness to turquoise coastline. Unwind on southern beaches and stroll the historic 17th-century Dutch ramparts of Galle Fort at golden hour.",
          },
          {
            day: 5,
            title: "Coastal Morning & Airport Departure",
            location: "Galle → Colombo Airport",
            description:
              "Enjoy fresh tropical fruit by the ocean before taking the scenic Southern Expressway directly to Colombo International Airport.",
          },
        ],
        destinations: [
          { name: "Udawalawe", description: "Premier sanctuary for year-round wild elephant sightings." },
          { name: "Yala National Park", description: "World-renowned habitat of the Sri Lankan leopard." },
          { name: "Galle Fort", description: "UNESCO coastal citadel blending colonial charm & ocean breezes." },
        ],
        options: [
          { name: "Eco Safari Lodge", description: "Boutique nature lodges near park gates with private safari jeeps." },
          { name: "Luxury Tented Camp", description: "All-inclusive glamping beneath the stars with resident naturalists." },
        ],
        activities: [
          "Private 4x4 Leopard Safari",
          "Elephant Transit Home Visit",
          "Birdwatching & Nature Photography",
          "Galle Fort Sunset Heritage Walk",
        ],
        inclusions: [
          "Private AC transfers & licensed chauffeur-guide",
          "Private 4x4 safari jeeps with experienced wildlife trackers",
          "4 nights safari lodge & coastal hotel accommodation",
          "Daily breakfast and safari refreshments",
        ],
        exclusions: [
          "National park entry permits (quoted transparently at current DWC rates)",
          "International airfare & personal travel insurance",
          "Optional Mirissa whale-watching excursion",
        ],
        seo: {
          metaTitle: "Wild Sri Lanka: Yala & Udawalawe Private Safari Tour",
          metaDescription:
            "Spot wild leopards in Yala and elephant herds in Udawalawe on a private 5-day Sri Lanka wildlife safari with CeyGo Travels.",
        },
        sortOrder: 3,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "tour-southern-coast-galle",
        slug: "southern-coast-bliss-and-galle-fort",
        title: "Southern Coast Bliss & Galle Heritage Escape",
        shortDescription:
          "Unwind along Mirissa's golden bays, watch blue whales, explore UNESCO Galle Dutch Fort, and savor coastal cuisine.",
        overview:
          "Curated by our own Galle-based local team, this sun-drenched coastal escape reveals the finest beaches, hidden surf coves, cinnamon estates, stilt fishermen, and cobbled colonial lanes of Sri Lanka's celebrated south.",
        idealFor:
          "Beach lovers, honeymooners, solo travelers, and families seeking sun, sea, and effortless relaxation.",
        category: "Beach & Coastal",
        durationDays: 5,
        durationLabel: "5 Days / 4 Nights",
        startingPrice: 640,
        currency: "USD",
        priceNote: "Indicative starting rate per person — customized upon inquiry",
        coverImage: "/images/tours/galle-fort.jpg",
        galleryImages: [
          "/images/tours/galle-fort.jpg",
          "/images/tours/mirissa-coast.jpg",
          "/images/hero-bg.png",
        ],
        featured: true,
        status: "published",
        highlights: [
          "Insider walking tour of UNESCO-listed Galle Dutch Fort & Lighthouse",
          "Coconut Tree Hill & golden bays of Mirissa and Unawatuna",
          "Madu River mangrove boat safari & Ceylon cinnamon island visit",
          "Seasonal whale & dolphin watching cruise off the southern shelf",
        ],
        specifications: [
          { label: "Duration", value: "5 Days / 4 Nights" },
          { label: "Tour Style", value: "Coastal Leisure & Boutique Culture" },
          { label: "Region", value: "Bentota, Galle, Unawatuna & Mirissa" },
          { label: "Best Season", value: "Nov – Apr" },
          { label: "Pace", value: "Unhurried & Relaxed" },
        ],
        itinerary: [
          {
            day: 1,
            title: "Colombo to Bentota & Madu River Mangrove Safari",
            location: "Colombo → Bentota → Galle",
            description:
              "Glide through serene mangrove tunnels along the Madu River, watch traditional cinnamon peeling on a quiet islet, and arrive at your beachfront boutique hotel near Galle.",
          },
          {
            day: 2,
            title: "Galle Dutch Fort Heritage Walk & Sunset Ramparts",
            location: "Galle Fort",
            description:
              "Explore boutique galleries, historic churches, spice cafés, and the iconic white lighthouse of Galle Fort with our local insider before sunset cocktails overlooking the Indian Ocean.",
          },
          {
            day: 3,
            title: "Mirissa Coast, Coconut Tree Hill & Optional Whale Watching",
            location: "Mirissa & Weligama",
            description:
              "Set sail at dawn in search of blue whales and spinner dolphins (Nov–Apr), then spend the afternoon relaxing at Coconut Tree Hill and swimming in turquoise bays.",
          },
          {
            day: 4,
            title: "Handunugoda White Tea Estate & Beach Leisure",
            location: "Ahangama & Unawatuna",
            description:
              "Visit the lowland Virgin White Tea plantation near Koggala Lake, followed by free afternoon time for surfing, Ayurveda spa treatments, or golden beach lounging.",
          },
          {
            day: 5,
            title: "Southern Expressway Return to Colombo Airport",
            location: "Galle → CMB Airport",
            description:
              "Savor a slow oceanfront breakfast before a smooth 2.5-hour expressway transfer back to Colombo International Airport.",
          },
        ],
        destinations: [
          { name: "Galle Fort", description: "400-year-old coastal fortress with vibrant dining and artisan shops." },
          { name: "Mirissa", description: "Crescent palm beaches, whale watching, and laid-back surf culture." },
          { name: "Bentota & Madu River", description: "Lush lagoon waterways and golden west-coast sands." },
        ],
        options: [
          { name: "Boutique Beach Resort", description: "Ocean-view boutique properties with breakfast & private transfers." },
          { name: "Private Coastal Villa", description: "Exclusive villa stays with private pool & sunset seafood dining." },
        ],
        activities: [
          "Galle Fort Insider Walk",
          "Madu River Boat Safari",
          "Seasonal Blue Whale Watching",
          "Lowland White Tea Tasting",
        ],
        inclusions: [
          "Private AC vehicle & local Galle-based chauffeur-guide",
          "4 nights coastal boutique hotel accommodation with breakfast",
          "Madu River boat safari & cinnamon island experience",
          "Airport arrival & departure transfers",
        ],
        exclusions: [
          "Flights, visa, and travel insurance",
          "Optional whale-watching boat tickets & water sports",
          "Lunches and dinners",
        ],
        seo: {
          metaTitle: "Southern Coast & Galle Fort Beach Escape — 5 Days",
          metaDescription:
            "Experience Galle Dutch Fort, Mirissa beaches, and mangrove river safaris with CeyGo Travels' local Galle team.",
        },
        sortOrder: 4,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "tour-grand-island-odyssey",
        slug: "grand-pearl-of-the-indian-ocean-10-day-tour",
        title: "Grand Pearl of the Indian Ocean: 10-Day Complete Sri Lanka",
        shortDescription:
          "Our flagship all-in-one journey uniting Sigiriya, Kandy, Nuwara Eliya, Ella train, Yala safari, and southern beaches.",
        overview:
          "Experience the full kaleidoscope of Sri Lanka in one seamless, unhurried 10-day private circuit. From ancient stone fortresses and sacred hill temples to emerald tea trails, leopard safaris, and palm-fringed southern bays, every transition is choreographed for effortless wonder.",
        idealFor:
          "Travelers wanting the definitive Sri Lankan experience covering culture, highlands, wildlife, and beaches in a single trip.",
        category: "Signature Round Tours",
        durationDays: 10,
        durationLabel: "10 Days / 9 Nights",
        startingPrice: 1390,
        currency: "USD",
        priceNote: "Indicative starting rate per person — tailored to your dates & hotel class",
        coverImage: "/images/tours/mirissa-coast.jpg",
        galleryImages: [
          "/images/tours/sigiriya.jpg",
          "/images/tours/kandy-temple.jpg",
          "/images/tours/ella-train.jpg",
          "/images/tours/yala-safari.jpg",
          "/images/tours/galle-fort.jpg",
          "/images/tours/mirissa-coast.jpg",
        ],
        featured: true,
        status: "published",
        highlights: [
          "All four iconic regions: Cultural Triangle, Tea Highlands, Yala Wildlife & South Coast",
          "Sigiriya Lion Rock & Dambulla Caves guided discovery",
          "Sacred Temple of the Tooth Relic in Kandy",
          "Iconic blue train journey across Nine Arch Bridge to Ella",
          "Private 4x4 leopard & elephant safari in Yala National Park",
          "Two tranquil coastal nights near Galle Fort & Mirissa",
        ],
        specifications: [
          { label: "Duration", value: "10 Days / 9 Nights" },
          { label: "Tour Style", value: "Complete Private Island Circuit" },
          { label: "Start / End", value: "Colombo Airport (CMB)" },
          { label: "Best Season", value: "Year-Round (Coast adjusted by monsoon)" },
          { label: "Pace", value: "Balanced & Well-Paced" },
        ],
        itinerary: [
          {
            day: 1,
            title: "Arrival in Sri Lanka & Negombo Coastal Welcome",
            location: "CMB Airport → Negombo",
            description: "Warm greeting at the airport and short transfer to your seaside hotel to recover from your flight.",
          },
          {
            day: 2,
            title: "Pinnawala / Cultural Triangle Arrival & Village Lunch",
            location: "Negombo → Sigiriya",
            description: "Journey into the emerald Cultural Triangle with an authentic village lunch and sunset views of Sigiriya.",
          },
          {
            day: 3,
            title: "Sigiriya Lion Rock Fortress & Minneriya Elephant Safari",
            location: "Sigiriya → Minneriya",
            description: "Climb Sigiriya at sunrise followed by an exhilarating afternoon elephant safari in Minneriya National Park.",
          },
          {
            day: 4,
            title: "Dambulla Golden Temple & Kandy Evening Ceremony",
            location: "Sigiriya → Dambulla → Kandy",
            description: "Explore Dambulla's painted caves and Matale spice gardens before experiencing Kandy's evening drumming and temple blessings.",
          },
          {
            day: 5,
            title: "Royal Botanical Gardens & Tea Highlands of Nuwara Eliya",
            location: "Kandy → Nuwara Eliya",
            description: "Ascend past Ramboda waterfalls into misty tea estates with a guided factory tasting.",
          },
          {
            day: 6,
            title: "Scenic Mountain Train to Ella & Nine Arch Bridge",
            location: "Nuwara Eliya → Ella",
            description: "Ride the iconic mountain railway through clouds and tea valleys into Ella.",
          },
          {
            day: 7,
            title: "Little Adam's Peak & Transfer to Yala Wilderness",
            location: "Ella → Yala",
            description: "Morning mountain walk followed by a scenic descent to Yala's wild southern plains.",
          },
          {
            day: 8,
            title: "Yala National Park 4x4 Safari & South Coast Arrival",
            location: "Yala → Mirissa / Galle",
            description: "Dawn leopard tracking safari before relaxing beside the turquoise waves of the south coast.",
          },
          {
            day: 9,
            title: "Galle Dutch Fort & Beach Relaxation Day",
            location: "Galle & Mirissa",
            description: "Free beach morning and golden-hour walking tour inside UNESCO-listed Galle Fort.",
          },
          {
            day: 10,
            title: "Colombo Highlights & Departure Transfer",
            location: "Galle → CMB Airport",
            description: "Return smoothly via the Southern Expressway for your onward flight home.",
          },
        ],
        destinations: [
          { name: "Sigiriya & Dambulla", description: "Ancient kingdoms and golden cave sanctuaries." },
          { name: "Kandy & Nuwara Eliya", description: "Sacred culture and misty Ceylon tea estates." },
          { name: "Ella & Yala", description: "Iconic mountain rail and premier big-game safaris." },
          { name: "Galle & Mirissa", description: "Colonial fort charm and sun-kissed beaches." },
        ],
        options: [
          { name: "Signature 4-Star", description: "Carefully vetted boutique hotels, breakfast daily & private car/van." },
          { name: "Ultra-Luxury 5-Star", description: "Relais & Châteaux / 5-star resorts, half-board & luxury vehicle." },
        ],
        activities: [
          "Sigiriya Climb",
          "Minneriya & Yala 4x4 Safaris",
          "Scenic Highland Train",
          "Ceylon Tea Tasting",
          "Galle Fort Sunset Walk",
        ],
        inclusions: [
          "Dedicated private AC vehicle & licensed chauffeur-guide for all 10 days",
          "9 nights handpicked accommodation with daily breakfast",
          "Airport meet, greet & expressway return transfer",
          "Train ticket coordination & safari jeep arrangement",
          "24/7 CeyGo Travels concierge support",
        ],
        exclusions: [
          "International flights & Sri Lanka ETA visa",
          "Site entry fees & safari park tickets (optional all-inclusive upgrade available)",
          "Lunches, dinners & personal expenses",
        ],
        seo: {
          metaTitle: "10-Day Complete Sri Lanka Private Tour | CeyGo Travels",
          metaDescription:
            "Our flagship 10-day Sri Lanka tour covering Sigiriya, Kandy, Ella train, Yala leopard safari, and Galle beaches.",
        },
        sortOrder: 5,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "tour-sacred-kandy-honeymoon",
        slug: "romantic-ceylon-honeymoon-retreat",
        title: "Romantic Ceylon: Boutique Honeymoon & Wellness Retreat",
        shortDescription:
          "Candlelit hill-country vistas, private Ayurvedic spa rituals, scenic rail charm, and secluded beachfront villas.",
        overview:
          "Designed for newlyweds and couples celebrating a special milestone. Enjoy unhurried mornings in mist-draped mountain sanctuaries, private twilight visits in Kandy, soothing Sri Lankan Ayurveda wellness, and intimate oceanfront sunsets along the southern coast.",
        idealFor:
          "Honeymooners, anniversary travelers, and couples seeking boutique privacy and romance.",
        category: "Cultural & Heritage",
        durationDays: 7,
        durationLabel: "7 Days / 6 Nights",
        startingPrice: 1120,
        currency: "USD",
        priceNote: "Indicative starting rate per person — bespoke romance upgrades included",
        coverImage: "/images/tours/kandy-temple.jpg",
        galleryImages: [
          "/images/tours/kandy-temple.jpg",
          "/images/tours/ella-train.jpg",
          "/images/tours/galle-fort.jpg",
        ],
        featured: false,
        status: "published",
        highlights: [
          "Twilight lakeside romance & Temple of the Tooth visit in Kandy",
          "Private couples' Ayurvedic wellness & herbal spa ritual",
          "Scenic tea plantation stay & Nine Arch Bridge vista",
          "Private candlelit seafood dinner on the southern coast",
        ],
        specifications: [
          { label: "Duration", value: "7 Days / 6 Nights" },
          { label: "Tour Style", value: "Boutique Luxury Honeymoon" },
          { label: "Start / End", value: "Colombo Airport (CMB)" },
          { label: "Best Season", value: "Year-Round" },
          { label: "Pace", value: "Slow & Romantic" },
        ],
        itinerary: [
          {
            day: 1,
            title: "Arrival & Private Transfer to Kandy Sanctuary",
            location: "CMB Airport → Kandy",
            description: "Flower garland airport welcome and private drive into the lush hills of Kandy.",
          },
          {
            day: 2,
            title: "Royal Gardens, Temple of the Tooth & Couples' Ayurveda",
            location: "Kandy",
            description: "Stroll through orchid avenues at Peradeniya, unwind with a rejuvenating Ayurveda treatment, and visit the illuminated lakefront temple at dusk.",
          },
          {
            day: 3,
            title: "Tea Highlands & Colonial High Tea",
            location: "Kandy → Hatton / Nuwara Eliya",
            description: "Private tea estate experience followed by traditional afternoon high tea overlooking emerald hills.",
          },
          {
            day: 4,
            title: "Scenic Train to Ella & Mountain Sunset",
            location: "Nanu Oya → Ella",
            description: "Glide across mountain ridges by train into a secluded valley-view boutique resort.",
          },
          {
            day: 5,
            title: "Southern Coast Boutique Beach Escape",
            location: "Ella → Galle / Mirissa",
            description: "Descend to the tropical Indian Ocean coast with complimentary honeymoon room setup.",
          },
          {
            day: 6,
            title: "Galle Fort Private Stroll & Candlelit Beach Dinner",
            location: "Galle Fort & South Coast",
            description: "Discover artisan jewelry and historic ramparts in Galle Fort, culminating in a private beachside dinner under the stars.",
          },
          {
            day: 7,
            title: "Leisurely Morning & Private Airport Transfer",
            location: "Galle → CMB Airport",
            description: "Final ocean swim and effortless expressway transfer for your departure flight.",
          },
        ],
        destinations: [
          { name: "Kandy", description: "Romantic lakeside heritage and tropical botanical beauty." },
          { name: "Ella", description: "Secluded mountain vistas and intimate hillside retreats." },
          { name: "Galle Coast", description: "Golden sunsets, boutique villas, and fine coastal dining." },
        ],
        options: [
          { name: "Boutique Romance", description: "Curated boutique retreats with honeymoon surprises." },
          { name: "Private Pool Villa Tier", description: "Private plunge pools, spa session & sunset yacht add-on." },
        ],
        activities: [
          "Couples' Ayurveda Wellness Ritual",
          "Private Candlelit Beach Dinner",
          "Scenic Highland Railway",
          "Galle Fort Boutique Exploration",
        ],
        inclusions: [
          "Private luxury AC car & dedicated chauffeur-guide",
          "6 nights boutique honeymoon stays with daily breakfast",
          "Complimentary romantic dinner & floral welcome",
          "24/7 concierge care",
        ],
        exclusions: [
          "International airfare & visa",
          "Personal expenses & optional yacht charter",
        ],
        seo: {
          metaTitle: "Romantic Ceylon 7-Day Sri Lanka Honeymoon Tour",
          metaDescription:
            "Celebrate love in Sri Lanka with Kandy's misty lakes, Ella's highlands, Ayurveda spa rituals, and Galle's boutique beaches.",
        },
        sortOrder: 6,
        createdAt: now,
        updatedAt: now,
      },
    ],

    testimonials: [
      {
        id: "rev-1",
        name: "Claire & Thomas H.",
        location: "United Kingdom",
        rating: 5,
        quote:
          "CeyGo Travels turned our first visit to Sri Lanka into the trip of a lifetime. Every hotel, sunrise stop at Sigiriya, and the train tickets to Ella were handled seamlessly—our chauffeur-guide felt like family.",
        tourName: "Grand Pearl of the Indian Ocean",
        sourcePermission: "Approved Guest Feedback",
        published: true,
        sortOrder: 1,
        createdAt: now,
      },
      {
        id: "rev-2",
        name: "Markus & Elena W.",
        location: "Germany",
        rating: 5,
        quote:
          "We requested a custom itinerary mixing wildlife in Yala with quiet boutique stays near Galle. The CeyGo team listened to every detail, responded quickly on WhatsApp, and even arranged a surprise anniversary dinner.",
        tourName: "Tailor-Made Sri Lanka Journey",
        sourcePermission: "Approved Guest Feedback",
        published: true,
        sortOrder: 2,
        createdAt: now,
      },
      {
        id: "rev-3",
        name: "Priya & Rohan S.",
        location: "Australia",
        rating: 5,
        quote:
          "Traveling with kids can be hectic, but CeyGo paced our 8-day family holiday perfectly. Safe driving, spotless vehicle, ethical elephant sightings in Udawalawe, and unforgettable local food recommendations!",
        tourName: "Wild Sri Lanka & South Coast",
        sourcePermission: "Approved Guest Feedback",
        published: true,
        sortOrder: 3,
        createdAt: now,
      },
    ],

    gallery: [
      {
        id: "gal-1",
        title: "Sigiriya Lion Rock at Golden Hour",
        category: "Heritage",
        imageUrl: "/images/tours/sigiriya.jpg",
        altText: "Aerial view of Sigiriya Lion Rock Fortress above lush jungle in Sri Lanka",
        caption: "5th-century UNESCO rock citadel rising above the Cultural Triangle.",
        featured: true,
        sortOrder: 1,
        createdAt: now,
      },
      {
        id: "gal-2",
        title: "Nine Arch Bridge & Highland Train",
        category: "Highlands",
        imageUrl: "/images/tours/ella-train.jpg",
        altText: "Blue Sri Lankan train crossing the stone Nine Arch Bridge in Ella",
        caption: "The iconic mountain rail crossing surrounded by emerald tea estates.",
        featured: true,
        sortOrder: 2,
        createdAt: now,
      },
      {
        id: "gal-3",
        title: "Sri Lankan Leopard in Yala",
        category: "Wildlife",
        imageUrl: "/images/tours/yala-safari.jpg",
        altText: "Sri Lankan leopard resting on a granite rock in Yala National Park",
        caption: "Golden-hour sighting during a private 4x4 safari in Yala National Park.",
        featured: true,
        sortOrder: 3,
        createdAt: now,
      },
      {
        id: "gal-4",
        title: "Galle Dutch Fort Lighthouse",
        category: "Beaches",
        imageUrl: "/images/tours/galle-fort.jpg",
        altText: "Galle Fort lighthouse with palm trees at sunset overlooking the Indian Ocean",
        caption: "Historic ramparts and golden sunsets right in our hometown of Galle.",
        featured: true,
        sortOrder: 4,
        createdAt: now,
      },
      {
        id: "gal-5",
        title: "Temple of the Sacred Tooth Relic",
        category: "Heritage",
        imageUrl: "/images/tours/kandy-temple.jpg",
        altText: "Illuminated Temple of the Tooth reflecting in Kandy Lake at twilight",
        caption: "Sacred evening blessings along the tranquil shores of Kandy Lake.",
        featured: true,
        sortOrder: 5,
        createdAt: now,
      },
      {
        id: "gal-6",
        title: "Coconut Tree Hill, Mirissa",
        category: "Beaches",
        imageUrl: "/images/tours/mirissa-coast.jpg",
        altText: "Panoramic turquoise bay and palm headland at Mirissa, Sri Lanka",
        caption: "Turquoise Indian Ocean bays and sun-drenched southern sands.",
        featured: true,
        sortOrder: 6,
        createdAt: now,
      },
    ],

    faqs: [
      {
        id: "faq-1",
        question: "Can every tour package be customized to our dates and preferences?",
        answer:
          "Yes! Every CeyGo Travels tour is 100% private and flexible. You can adjust the number of nights, swap destinations, upgrade hotel categories, or build a completely original itinerary using our Tailor Made Tours planner.",
        page: "both",
        category: "Planning",
        published: true,
        sortOrder: 1,
      },
      {
        id: "faq-2",
        question: "What is the best time of year to visit Sri Lanka?",
        answer:
          "Sri Lanka is a year-round destination thanks to two regional monsoons. December to April is ideal for the South & West Coasts (Galle, Mirissa, Bentota) and Hill Country, while May to September shines on the East Coast (Trincomalee, Pasikudah) and Cultural Triangle.",
        page: "home",
        category: "Seasons",
        published: true,
        sortOrder: 2,
      },
      {
        id: "faq-3",
        question: "Are airport transfers and a private driver-guide included?",
        answer:
          "Yes. All multi-day packages include airport meet-and-greet at Bandaranaike International Airport (CMB), a private air-conditioned vehicle tailored to your group size, fuel, highway tolls, and a licensed local chauffeur-guide.",
        page: "both",
        category: "Inclusions",
        published: true,
        sortOrder: 3,
      },
      {
        id: "faq-4",
        question: "How far in advance should we book for scenic Ella train tickets?",
        answer:
          "Sri Lanka Railways releases reserved seats on the Kandy–Ella route approximately 30 days ahead of travel. We recommend confirming your itinerary at least 6–8 weeks early so our team can secure your preferred seating class right on release.",
        page: "home",
        category: "Booking",
        published: true,
        sortOrder: 4,
      },
      {
        id: "faq-5",
        question: "How do I receive a quote and confirm my booking?",
        answer:
          "Submit an inquiry on any tour page, fill out our Tailor Made Tours form, or message us directly on WhatsApp (+94 77 450 6928). Our Galle travel specialists prepare a detailed day-by-day proposal with transparent pricing and no hidden fees.",
        page: "about",
        category: "Booking",
        published: true,
        sortOrder: 5,
      },
    ],

    credentials: [
      {
        id: "cred-1",
        title: "Local Sri Lankan Tour Operations Registration",
        issuer: "Galle District, Sri Lanka",
        description:
          "Operating locally from Angulugaha, Galle with verified local business contact, licensed chauffeur-guides, and insured private tourist vehicles.",
        documentUrl: "",
        status: "verified",
        published: true,
        sortOrder: 1,
      },
      {
        id: "cred-2",
        title: "Licensed National & Chauffeur Tourist Guides",
        issuer: "Sri Lanka Tourism Training Standards",
        description:
          "All multi-day private tours are accompanied by vetted, English-speaking Sri Lankan guides trained in hospitality, safety, and heritage interpretation.",
        documentUrl: "",
        status: "verified",
        published: true,
        sortOrder: 2,
      },
      {
        id: "cred-3",
        title: "SLTDA Accreditation & Documentation",
        issuer: "Sri Lanka Tourism Development Authority",
        description:
          "Upload and link current official certificates directly via the CeyGo Admin Panel once approved for public display.",
        documentUrl: "",
        status: "pending",
        published: true,
        sortOrder: 3,
      },
    ],

    inquiries: [
      {
        id: "inq-sample-1",
        referenceCode: "CG-INQ-1001",
        name: "Sophia Bennett",
        email: "sophia.bennett@example.com",
        phone: "+44 7700 900123",
        country: "United Kingdom",
        subject: "Inquiry about Grand Pearl 10-Day Tour",
        tourSlug: "grand-pearl-of-the-indian-ocean-10-day-tour",
        tourTitle: "Grand Pearl of the Indian Ocean: 10-Day Complete Sri Lanka",
        message:
          "Hello CeyGo team! We are two couples planning to visit Sri Lanka in January for 10 nights and love the Grand Pearl itinerary. Could you share boutique 4-star pricing?",
        status: "new",
        adminNotes: "Sample starter inquiry — manage or archive from Admin Panel.",
        createdAt: now,
        updatedAt: now,
      },
    ],

    tailorMadeRequests: [
      {
        id: "tm-sample-1",
        referenceCode: "CG-TM-2001",
        arrivalDate: "2027-01-14",
        departureDate: "2027-01-24",
        totalNights: 10,
        adults: 2,
        children: 0,
        infants: 0,
        totalTravelers: 2,
        interests: { culture: 30, wildlife: 30, beaches: 25, adventure: 15 },
        accommodationType: "Boutique & Heritage",
        budgetAmount: 3500,
        budgetCurrency: "USD",
        transportPreference: "Private Luxury Sedan",
        mealPlan: "Half Board (Breakfast & Dinner)",
        guideLanguage: "English",
        requestedActivities: [
          "Scenic Kandy–Ella Train",
          "Yala Leopard Safari",
          "Sigiriya Sunrise Climb",
          "Galle Fort Sunset Walk",
        ],
        preferredContact: "WhatsApp",
        name: "Liam & Hannah Carter",
        email: "liam.carter@example.com",
        phone: "+61 412 345 678",
        country: "Australia",
        specialRequirements:
          "Honeymoon trip — would love boutique ocean-view stay in Galle for the last 3 nights.",
        status: "in_review",
        adminNotes: "Sample starter tailor-made request — edit status or export to CSV.",
        createdAt: now,
        updatedAt: now,
      },
    ],

    outboundRequests: [],

    users: [
      {
        id: "admin-root-1",
        email:
          process.env.ADMIN_INITIAL_EMAIL?.trim() || "admin@ceygotravels.com",
        name: "CeyGo Super Admin",
        role: "admin",
        passwordHash: hashPassword(
          process.env.ADMIN_INITIAL_PASSWORD ||
            crypto.randomBytes(24).toString("hex")
        ),
        active: true,
        lastLoginAt: null,
        createdAt: now,
      },
      {
        id: "admin-manager-1",
        email:
          process.env.MANAGER_INITIAL_EMAIL?.trim() ||
          "manager@ceygotravels.com",
        name: "Operations Manager",
        role: "manager",
        passwordHash: hashPassword(
          process.env.MANAGER_INITIAL_PASSWORD ||
            crypto.randomBytes(24).toString("hex")
        ),
        active: true,
        lastLoginAt: null,
        createdAt: now,
      },
    ],
  };
}
