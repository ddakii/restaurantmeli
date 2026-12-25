import { base } from "../lib/server";
export default function sitemap() {
  return [{ url: base }, { url: base + "/menyja" }];
}
