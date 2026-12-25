import { base } from "../lib/server";
export default function robots() {
  return {
    rules: { userAgent: "*", disallow: ["/admin", "/anulo", "/api"] },
    sitemap: base + "/sitemap.xml",
  };
}
