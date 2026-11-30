"use client";

import { usePathname } from "next/navigation";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div key={pathname} className="animate-ceygo-page-enter w-full min-w-0 flex-1">
      {children}
    </div>
  );
}
