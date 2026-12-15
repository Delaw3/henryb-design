import { siteSettings } from "@/data/siteSettings";

export default function robots() {
  const base = siteSettings.url.replace(/\/$/, "");

  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
