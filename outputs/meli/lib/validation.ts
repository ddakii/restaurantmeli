import { z } from "zod";
import { areas } from "./defaults";
const text = z.string().trim().max(150),
  opt = text.optional().default(""),
  email = z.union([z.email(), z.literal("")]),
  area = z.enum(areas),
  id = text.min(1);
const image = z
  .string()
  .regex(
    /^([/][0-8]\.webp|https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\/[\w.-]+)$/,
  );
const social = z.union([z.url({ protocol: /^https$/ }), z.literal("")]);
const hour = "(?:[01]\\d|2[0-3]):[0-5]\\d";
export const config = z.object({
  name: id,
  address: text,
  phone: text,
  email,
  instagram: social,
  facebook: social,
  hours: z
    .array(
      z
        .string()
        .refine(
          (t) =>
            !t ||
            (new RegExp("^" + hour + "-" + hour + "$").test(t) &&
              t.slice(0, 5) < t.slice(6)),
        ),
    )
    .length(7),
  closed: z
    .string()
    .max(5000)
    .refine((t) =>
      t
        .split(",")
        .every((d) => !d.trim() || z.iso.date().safeParse(d.trim()).success),
    ),
  duration: z.number().int().min(15).max(720),
  tables: z
    .array(
      z.object({
        id,
        area,
        capacity: z.number().int().min(1).max(50),
        enabled: z.boolean(),
      }),
    )
    .refine((t) => new Set(t.map((x) => x.id)).size === t.length),
  gallery: z.array(image),
  categories: z.array(
    z.object({
      title: id,
      items: z.array(
        z.object({
          name: id,
          price: z.number().min(0).max(9999),
          description: z.string().max(500),
          image: image.or(z.literal("")),
          signature: z.boolean(),
          available: z.boolean(),
        }),
      ),
    }),
  ),
});
export const query = z.object({
  date: z.iso.date(),
  guests: z.coerce.number().int().positive().max(50),
  area,
});
export const request = query.extend({
  time: z.iso.time({ precision: -1 }),
  name: id.min(2),
  phone: z
    .string()
    .regex(/^[+\d ()-]{7,30}$/)
    .refine((s) => s.replace(/\D/g, "").length >= 7),
  email: email.default(""),
  occasion: opt,
  requests: z.string().max(800).default(""),
});
export const staff = request.extend({
  id: z.uuid().optional(),
  seat: opt,
  notes: z.string().max(2000).default(""),
  status: z.number().int().min(0).max(5),
});
