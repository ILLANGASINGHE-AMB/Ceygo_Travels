"use client";

import { usePathname } from "next/navigation";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = !pathname || pathname === "/";

  return (
    <div
      key={pathname}
      className={`w-full min-w-0 flex-1 ${
        isHome ? "" : "animate-ceygo-page-enter"
      }`}
    >
      {children}
    </div>
  );
}
