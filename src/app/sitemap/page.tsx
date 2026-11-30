import Link from "next/link";
import type { Metadata } from "next";
import { getDatabase } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sitemap",
  description: "Complete directory of pages and Sri Lanka tour packages on CeyGo Travels.",
};

export default async function SitemapHtmlPage() {
  const db = await getDatabase();
  const publishedTours = db.tours.filter((t) => t.status === "published");

  return (
    <PublicShell settings={db.settings}>
      <section className="bg-[#00233e] pb-14 pt-36 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h1 className="text-3xl font-extrabold sm:text-4xl">Website Sitemap</h1>
          <p className="mt-2 text-sm text-sky-200">
            Quick navigation directory for {db.settings.brandName}
          </p>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto grid max-w-5xl gap-10 px-4 sm:grid-cols-2 sm:px-6">
          <div>
            <h2 className="text-lg font-extrabold text-[#002b4d]">Main Pages</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#006c96]">
              <li><Link href="/" className="hover:underline">Home</Link></li>
              <li><Link href="/tours" className="hover:underline">Our Tours</Link></li>
              <li><Link href="/about" className="hover:underline">About Us</Link></li>
              <li><Link href="/tailor-made" className="hover:underline">Tailor Made Tours</Link></li>
              <li><Link href="/outbound-tours" className="hover:underline">Outbound Tours</Link></li>
              <li><Link href="/contact" className="hover:underline">Contact Us</Link></li>
              <li><Link href="/privacy-policy" className="hover:underline">Privacy Policy</Link></li>
              <li><Link href="/terms-and-conditions" className="hover:underline">Terms & Conditions</Link></li>
              <li><Link href="/cookie-policy" className="hover:underline">Cookie Policy</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#002b4d]">
              Published Tour Packages ({publishedTours.length})
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#006c96]">
              {publishedTours.map((tour) => (
                <li key={tour.id}>
                  <Link href={`/tours/${tour.slug}`} className="hover:underline">
                    {tour.title} ({tour.durationLabel})
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
