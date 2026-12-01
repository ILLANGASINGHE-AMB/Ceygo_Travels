import { Suspense } from "react";
import { Wrench } from "lucide-react";
import type { SiteSettings } from "@/types/cms";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CookieBanner } from "@/components/CookieBanner";
import { DevelopedByCredit } from "@/components/DevelopedByCredit";
import { SplashLoader } from "@/components/SplashLoader";
import { NavigationProgress } from "@/components/NavigationProgress";
import { PageTransition } from "@/components/PageTransition";

export function PublicShell({
  settings,
  children,
}: {
  settings: SiteSettings;
  children: React.ReactNode;
}) {
  const globalCopy = settings.pageCopy.global;

  if (settings.maintenanceMode) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-[#00233e] via-[#003b66] to-[#005d8f] px-4 text-center text-white">
        <div className="animate-ceygo-page-enter max-w-lg rounded-3xl bg-white/10 p-10 backdrop-blur-md ring-1 ring-white/20">
          <div className="mx-auto mb-6 inline-flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                !settings.logoUrl || settings.logoUrl === "/images/logo-tp.png"
                  ? "/images/logo-tp-light.png"
                  : settings.logoUrl
              }
              alt={settings.brandName}
              className="h-14 w-auto object-contain"
            />
          </div>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-sky-400/20 text-sky-300">
            <Wrench className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold">{globalCopy.maintenanceTitle}</h1>
          <p className="mt-3 text-sm text-sky-100">
            {globalCopy.maintenanceMessage}{" "}
            <a href={`tel:${settings.phone}`} className="font-semibold underline">
              {settings.phone}
            </a>{" "}
            •{" "}
            <a href={`mailto:${settings.email}`} className="font-semibold underline">
              {settings.email}
            </a>
          </p>
          <div className="mt-8 border-t border-white/15 pt-5">
            <DevelopedByCredit dark />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-clip">
      <SplashLoader
        logoUrl={settings.logoUrl || "/images/logo-tp.png"}
        brandName={settings.brandName}
        tagline={settings.tagline}
      />
      <Suspense fallback={null}>
        <NavigationProgress />
      </Suspense>

      <SiteHeader settings={settings} />
      <main className="flex w-full min-w-0 flex-1 flex-col">
        <PageTransition>{children}</PageTransition>
      </main>
      <SiteFooter settings={settings} />

      <CookieBanner
        message={globalCopy.cookieMessage}
        essentialLabel={globalCopy.cookieEssentialLabel}
        acceptLabel={globalCopy.cookieAcceptLabel}
      />
    </div>
  );
}
