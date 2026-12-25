import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/manrope/latin-400.css";
import "@fontsource/manrope/latin-600.css";
import "./style.css";
import { base } from "../lib/server";
export const metadata = {
  metadataBase: new URL(base),
  title: "Restaurant Meli · Shije që mbetet në kujtesë",
  description:
    "Tradita shqiptare, mish i përzgjedhur dhe mikpritje e ngrohtë. Zbuloni menynë dhe rezervoni tryezën tuaj.",
  openGraph: { images: ["/6.webp"] },
  icons: { icon: "/8.webp" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sq">
      <body>{children}</body>
    </html>
  );
}
import "./shell.css";

import "./house.css";
