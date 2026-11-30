import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Portal | CeyGo Travels",
  robots: { index: false, follow: false },
};

export default function OgyecAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
