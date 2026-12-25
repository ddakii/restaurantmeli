import { PrismaClient } from "@prisma/client";
import { Config, defaults } from "./defaults";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { DateTime } from "luxon";
const g = globalThis as unknown as { db?: PrismaClient };
export const db = (g.db ??= new PrismaClient());
export const zone = "Europe/Belgrade";
export const today = () => DateTime.now().setZone(zone).toISODate()!;
export const base = process.env.SITE_URL || "http://localhost:3000";
export async function site() {
  if (!process.env.DATABASE_URL) return defaults;
  const row = await db.site.findUniqueOrThrow({ where: { id: 1 } });
  const config = row.data as unknown as Config;
  return {
    ...config,
    address: config.address?.trim() || defaults.address,
    phone: config.phone?.trim() || defaults.phone,
  };
}
export const key = () => new TextEncoder().encode(process.env.SESSION_SECRET);
export async function admin() {
  if (key().length < 32 || !process.env.ADMIN_HASH) return false;
  try {
    return (
      (
        await jwtVerify((await cookies()).get("session")?.value || "", key(), {
          algorithms: ["HS256"],
        })
      ).payload.sub === "admin"
    );
  } catch {
    return false;
  }
}
