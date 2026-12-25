import { admin, base, db, key, zone } from "../../lib/server";
import { Config, statuses } from "../../lib/defaults";
import { config, query, request, staff } from "../../lib/validation";
import { slots } from "../../lib/slots";
import { z } from "zod";
import { DateTime } from "luxon";
import { SignJWT } from "jose";
import { cookies } from "next/headers";
import {
  randomBytes,
  createHash,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { after } from "next/server";
import { Resend } from "resend";
import { put } from "@vercel/blob";
import sharp from "sharp";
import type { Booking } from "@prisma/client";

const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
const busy = "Ky orar nuk është më i lirë. Zgjidhni një orar tjetër.";
class Conflict extends Error {}
function notify(r: Booking, token?: string) {
  const { RESEND_API_KEY, MAIL_FROM, RESTAURANT_EMAIL } = process.env;
  if (!RESEND_API_KEY || !MAIL_FROM) return;
  after(async () => {
    const mail = new Resend(RESEND_API_KEY);
    const summary = [
      r.id,
      DateTime.fromJSDate(r.start, { zone }).toFormat("dd.MM.yyyy HH:mm"),
      r.area,
      r.guests + " veta",
      statuses[r.status],
    ].join(" · ");
    async function send(to: string, text: string) {
      const { error } = await mail.emails.send({
        to,
        from: MAIL_FROM!,
        subject: "Restaurant Meli · " + statuses[r.status],
        text,
      });
      if (error) console.error("Mail failure", r.id, error.name);
    }
    await Promise.all([
      RESTAURANT_EMAIL &&
        send(
          RESTAURANT_EMAIL,
          [
            summary,
            r.name,
            r.phone,
            r.email,
            r.seat,
            r.requests,
            r.occasion,
          ].join("\n"),
        ),
      r.email &&
        send(
          r.email,
          "Faleminderit!\n" +
            summary +
            (token && r.status < 2
              ? "\nAnuloni rezervimin këtu " + base + "/anulo#" + token
              : ""),
        ),
    ]);
  });
}
export async function POST(req: Request) {
  try {
    if (req.headers.get("origin") !== new URL(base).origin)
      return fail("Qasje e ndaluar", 403);
    if (!process.env.DATABASE_URL)
      return fail("Rezervimet online nuk janë aktive.", 503);
    if (req.headers.get("content-type")?.startsWith("multipart/form-data")) {
      if (!(await admin())) return fail("Hyni sërish", 401);
      const file = (await req.formData()).get("file");
      if (!(file instanceof File) || file.size > 4000000)
        return fail("Zgjidhni fotografi deri në 4 MB.");
      const buffer = await sharp(await file.arrayBuffer(), {
        limitInputPixels: 40000000,
      })
        .rotate()
        .resize(1800, 1800, { fit: "inside", withoutEnlargement: true })
        .webp()
        .toBuffer();
      return Response.json(
        await put(crypto.randomUUID() + ".webp", buffer, {
          access: "public",
          contentType: "image/webp",
        }),
      );
    }
    const { action, data } = await req.json();
    if (
      !["login", "slots", "book", "cancel"].includes(action) &&
      !(await admin())
    )
      return fail("Hyni sërish", 401);
    if (["login", "book", "slots", "cancel"].includes(action)) {
      const ip = process.env.VERCEL ? req.headers.get("x-real-ip") : "local";
      const id = hash(ip + action + Math.floor(Date.now() / 600000));
      const result = await db.$queryRaw<
        { count: number }[]
      >`INSERT INTO "Attempt" VALUES (${id},1,now()+interval '15 minutes') ON CONFLICT(id) DO UPDATE SET count="Attempt".count+1 RETURNING count`;
      if (result[0].count > (action === "slots" ? 180 : 10))
        return fail("Provoni përsëri pas 10 minutash.", 429);
      if (Math.random() < 0.05)
        await db.attempt.deleteMany({ where: { expires: { lt: new Date() } } });
    }
    if (action === "login") {
      const [salt, expected] = (process.env.ADMIN_HASH || "").split(".");
      if (
        !expected ||
        key().length < 32 ||
        !timingSafeEqual(
          scryptSync(z.string().max(512).parse(data), salt, 64),
          Buffer.from(expected, "hex"),
        )
      )
        return fail("Fjalëkalim i pasaktë", 401);
      const jwt = await new SignJWT({})
        .setSubject("admin")
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("8h")
        .sign(key());
      (await cookies()).set("session", jwt, {
        httpOnly: true,
        sameSite: "strict",
        secure: base.startsWith("https:"),
        maxAge: 28800,
        path: "/",
      });
      return Response.json(true);
    }
    if (action === "logout") {
      (await cookies()).delete("session");
      return Response.json(true);
    }
    if (action === "dashboard") {
      const site = await db.site.findUniqueOrThrow({ where: { id: 1 } });
      return Response.json({
        ...site,
        rows: await db.booking.findMany({
          orderBy: { start: "asc" },
          omit: { token: true },
        }),
      });
    }
    if (action === "cancel") {
      const r = await db.booking
        .update({
          where: {
            token: hash(z.string().length(64).parse(data)),
            status: { lt: 2 },
            start: { gt: new Date() },
          },
          data: { status: 2 },
        })
        .catch(() => null);
      if (!r) return fail("Lidhja nuk është më e vlefshme.");
      notify(r);
      return Response.json(true);
    }
    if (!["slots", "save", "book", "edit"].includes(action))
      return fail("Gabim");
    const token = randomBytes(32).toString("hex");
    const result = await db.$transaction(async (tx) => {
      if (action !== "slots")
        await tx.$queryRaw`SELECT id FROM "Site" WHERE id=1 FOR UPDATE`;
      const site = await tx.site.findUniqueOrThrow({ where: { id: 1 } });
      const c = site.data as unknown as Config;
      if (action === "save") {
        const next = config.parse(data.data);
        if (site.version !== data.version)
          throw new Conflict("Të dhënat kanë ndryshuar. Rifreskoni faqen.");
        const active = await tx.booking.findMany({
          where: { end: { gt: new Date() }, status: { lt: 2 } },
        });
        if (
          active.some(
            (r) =>
              !next.tables.some(
                (t) =>
                  t.id === r.seat &&
                  t.capacity >= r.guests &&
                  t.area === r.area,
              ),
          )
        )
          throw new Conflict("Një tavolinë ka rezervime aktive.");
        await tx.site.update({
          where: { id: 1 },
          data: { data: next, version: { increment: 1 } },
        });
        return true;
      }
      const q = query.parse(data);
      const d = DateTime.fromISO(q.date, { zone });
      const rows = await tx.booking.findMany({
        where: {
          start: { lt: d.plus({ days: 1 }).toJSDate() },
          end: { gt: d.toJSDate() },
          status: { lt: 2 },
        },
      });
      if (action === "slots")
        return slots(c, q.date, q.area, q.guests, rows).map((x) => x.time);
      const { date, time, id, seat, ...fields } =
        action === "edit"
          ? staff.parse(data)
          : {
              ...request.parse(data),
              id: undefined,
              seat: "",
              status: 0,
              notes: "",
            };
      const old = id
        ? await tx.booking.findUniqueOrThrow({ where: { id } })
        : null;
      if (old && old.updated.toISOString() !== data.updated)
        throw new Conflict("Rezervimi ka ndryshuar. Rifreskoni faqen.");
      if (
        old &&
        old.seat === seat &&
        old.area === fields.area &&
        old.guests === fields.guests &&
        DateTime.fromJSDate(old.start, { zone }).toFormat(
          "yyyy-MM-dd HH:mm",
        ) ===
          date + " " + time &&
        (old.status < 2 || fields.status >= 2)
      )
        return tx.booking.update({ where: { id }, data: fields });
      const slot = slots(
        c,
        date,
        q.area,
        q.guests,
        rows.filter((r) => r.id !== id),
        seat,
      ).find((s) => s.time === time);
      if (!slot) throw new Conflict(busy);
      const record = {
        ...fields,
        start: slot.start,
        end: slot.end,
        seat: slot.seat,
      };
      return id
        ? tx.booking.update({ where: { id }, data: record })
        : tx.booking.create({ data: { ...record, token: hash(token) } });
    });
    if (typeof result === "object" && !Array.isArray(result)) {
      notify(result, action === "book" || !data.id ? token : undefined);
      return Response.json({
        id: result.id,
        token: action === "book" ? token : undefined,
      });
    }
    return Response.json(result);
  } catch (e) {
    if (e instanceof Conflict) return fail(e.message, 409);
    if (e instanceof z.ZodError)
      return fail(
        "Kontrolloni të dhënat e shënuara. " + e.issues[0].path.join(" "),
      );
    console.error("API failure", e instanceof Error ? e.name : "unknown");
    return fail("Shërbimi nuk është i disponueshëm. Provoni përsëri.", 503);
  }
}
