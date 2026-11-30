import { revalidatePath } from "next/cache";

export function revalidatePublicSite(extraPaths: string[] = []) {
  const basePaths = [
    "/",
    "/tours",
    "/outbound-tours",
    "/about",
    "/tailor-made",
    "/contact",
    "/privacy-policy",
    "/terms-and-conditions",
    "/cookie-policy",
    "/sitemap",
    "/sitemap.xml",
    ...extraPaths,
  ];
  for (const p of basePaths) {
    try {
      revalidatePath(p);
    } catch {
      // ignore if outside request lifecycle
    }
  }
}
