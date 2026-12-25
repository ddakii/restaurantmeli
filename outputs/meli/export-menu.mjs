import fs from "node:fs";
import { PrismaClient } from "@prisma/client";
import { defaults, price } from "./lib/defaults.ts";
const db = new PrismaClient();
const categories = process.env.DATABASE_URL
  ? (await db.site.findUniqueOrThrow({ where: { id: 1 } })).data.categories
  : defaults.categories;
await db.$disconnect();
const dir = process.argv[2] + "/";
const photos = JSON.parse(fs.readFileSync("lib/photos.json", "utf8"));
const esc = (t) =>
  String(t)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
fs.mkdirSync(dir + "ushqime", { recursive: true });
for (const f of ["4.webp", "8.webp"]) fs.copyFileSync("public/" + f, dir + f);
fs.writeFileSync(
  dir + "fotografite.html",
  fs
    .readFileSync("public/fotografite.html", "utf8")
    .replace('href="/menyja"', 'href="/"'),
);
let css = "";
for (const [family, name, weight, style] of [
  ["cormorant-garamond", "Cormorant Garamond", 500, "normal"],
  ["cormorant-garamond", "Cormorant Garamond", 500, "italic"],
  ["manrope", "Manrope", 400, "normal"],
  ["manrope", "Manrope", 600, "normal"],
]) {
  const file = family + "-latin-" + weight + "-" + style + ".woff2";
  fs.copyFileSync(
    "node_modules/@fontsource/" + family + "/files/" + file,
    dir + file,
  );
  fs.copyFileSync(
    "node_modules/@fontsource/" + family + "/LICENSE",
    dir + family + "-LICENSE.txt",
  );
  css +=
    '@font-face{font-family:"' +
    name +
    '";font-style:' +
    style +
    ";font-weight:" +
    weight +
    ";font-display:swap;src:url(/" +
    file +
    ")}";
}
fs.writeFileSync(
  dir + "menu.css",
  css + fs.readFileSync("app/menyja/menu.css", "utf8"),
);
let body =
  '<!doctype html><html lang="sq"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Restaurant Meli · Menyja</title><link rel="icon" href="/8.webp"><link rel="stylesheet" href="/menu.css"><link rel="stylesheet" href="/public.css"><link rel="stylesheet" href="/atelier.css"></head><body><main class="carte"><div class="cover" id="fillimi"><div><div class="kicker">Restaurant Meli</div><h1>Menyja</h1></div></div><nav class="ribbon" aria-label="Kategoritë">';
categories.forEach(
  (g, i) => (body += '<a href="#m' + i + '">' + esc(g.title) + "</a>"),
);
body +=
  '</nav><div class="pages"><div class="searchrow"><label><input type="search" aria-label="Kërkoni në meny" placeholder="Kërkoni në meny…"></label><a href="#burimet">Fotografi ilustruese</a></div><p id="empty" hidden>Nuk u gjet asnjë produkt.</p>';
categories.forEach((g, i) => {
  body +=
    '<section class="course" id="m' +
    i +
    '"><h2>' +
    esc(g.title) +
    '</h2><div class="plates">';
  for (const d of g.items) {
    const src = d.image || photos[d.name];
    if (src && /^\/(ushqime\/\d+\.jpg|[0-8]\.webp)$/.test(src))
      fs.copyFileSync("public" + src, dir + src.slice(1));
    body +=
      "<article>" +
      (src
        ? '<figure><img loading="' +
          (i ? "lazy" : "eager") +
          '" alt="' +
          esc(d.name) +
          '" src="' +
          esc(src) +
          '"></figure>'
        : "") +
      "<div><h3>" +
      esc(d.name) +
      "</h3><p>" +
      esc(d.available ? d.description : "Nuk është në dispozicion") +
      "</p><strong>" +
      price(d.price) +
      "</strong></div></article>";
  }
  body += "</div></section>";
});
fs.writeFileSync(
  dir + "index.html",
  body +
    '<footer id="burimet"><b>Restaurant Meli</b><p>Fotografitë janë ilustruese. Ju lutemi, verifikoni çmimet dhe disponueshmërinë me stafin.</p><a href="/fotografite.html">Autorët dhe licencat</a><a href="#fillimi">Në krye</a></footer></div></main><script src="/menu.js"></script></body></html>',
);

fs.copyFileSync("app/menyja/atelier.css",dir+"atelier.css");fs.copyFileSync("public/tavolina.webp",dir+"tavolina.webp");
