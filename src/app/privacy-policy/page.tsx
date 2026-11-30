import type { Metadata } from "next";
import { getDatabase } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How CeyGo Travels collects, uses, and protects your travel inquiry data.",
};

export default async function PrivacyPolicyPage() {
  const { settings } = await getDatabase();
  const legal = settings.pageCopy.legal;
  const paragraphs = legal.privacyBody.split(/\n\s*\n/).filter(Boolean);

  return (
    <PublicShell settings={settings}>
      <section className="bg-[#00233e] pb-14 pt-36 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h1 className="text-3xl font-extrabold sm:text-4xl">
            {legal.privacyTitle}
          </h1>
          <p className="mt-2 text-sm text-sky-200">
            Last updated: {new Date().getFullYear()} • {settings.brandName}
          </p>
        </div>
      </section>
      <section className="bg-white py-14">
        <div className="mx-auto max-w-4xl space-y-6 px-4 text-sm leading-relaxed text-slate-700 sm:px-6">
          {paragraphs.map((block, idx) => {
            const lines = block.split("\n");
            if (lines.length > 1) {
              return (
                <div key={idx} className="space-y-2">
                  <h2 className="text-xl font-bold text-[#002b4d]">{lines[0]}</h2>
                  <p>{lines.slice(1).join(" ")}</p>
                </div>
              );
            }
            return <p key={idx}>{block}</p>;
          })}
          <p className="pt-2 text-xs text-slate-500">
            Contact:{" "}
            <a
              href={`mailto:${settings.email}`}
              className="font-semibold text-[#006c96] underline"
            >
              {settings.email}
            </a>{" "}
            • {settings.phone}
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
