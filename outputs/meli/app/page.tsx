import { site, today, base } from "../lib/server";
import Home from "./Home";
export const dynamic = "force-dynamic";
export default async function Page() {
  const c = await site();
  const schema = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: c.name,
    url: base,
    image: base + "/6.webp",
    hasMenu: base + "/menyja",
    servesCuisine: "Shqiptare",
    address: c.address || undefined,
    telephone: c.phone || undefined,
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <Home c={c} today={today()} />
    </>
  );
}
