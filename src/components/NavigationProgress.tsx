"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigating, setNavigating] = useState(false);

  // Finish progress bar whenever the active route settles
  useEffect(() => {
    setNavigating(false);
  }, [pathname, searchParams]);

  // Listen for clicks on internal links to give immediate visual feedback
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const target = (event.target as HTMLElement | null)?.closest("a");
      if (!target) return;

      const href = target.getAttribute("href");
      const targetAttr = target.getAttribute("target");
      if (
        !href ||
        targetAttr === "_blank" ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("http://") ||
        href.startsWith("https://")
      ) {
        return;
      }

      const normalizedHref = href.split("#")[0].split("?")[0] || "/";
      if (normalizedHref !== pathname) {
        setNavigating(true);
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [pathname]);

  if (!navigating) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[3px] overflow-hidden bg-sky-950/20"
    >
      <div className="animate-ceygo-nav-progress h-full w-full bg-gradient-to-r from-[#0076b3] via-[#00c4ff] to-white shadow-[0_0_12px_rgba(0,196,255,0.9)]" />
    </div>
  );
}
