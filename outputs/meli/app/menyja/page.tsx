import { headers } from "next/headers";
import { site } from "../../lib/server";
import { Nav } from "../Nav";
import Carte from "./Carte";
import QRCode from "qrcode";
import "./menu.css";
export const dynamic = "force-dynamic";
export const metadata = { title: "Menyja · Restaurant Meli" };
export default async function Menu() {
  const c = await site();
  const url =
    process.env.PUBLIC_MENU_URL ||
    "https://restaurant-meli-menyja.fernygull16.chatgpt.site/";
  const qr = await QRCode.toDataURL(url, {
    width: 1080,
    margin: 4,
    errorCorrectionLevel: "Q",
    color: { dark: "#4a0a16" },
  });
  const local = (await headers()).get("x-meli-menu") === "1";
  return (
    <>
      {local ? (
        <header className="solid readonly">
          <a className="logo" href="/menyja">
            MELI<small>RESTAURANT</small>
          </a>
        </header>
      ) : (
        <Nav menu phone={c.phone} />
      )}
      <Carte categories={c.categories} qr={qr} url={url} />
    </>
  );
}

import "./atelier.css";
