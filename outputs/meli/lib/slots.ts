import { DateTime } from "luxon";
import { Config } from "./defaults";
import { zone } from "./server";
import type { Booking } from "@prisma/client";
export function slots(
  c: Config,
  date: string,
  area: string,
  n: number,
  rows: Booking[],
  seat = "",
) {
  const d = DateTime.fromISO(date, { zone }),
    hours = c.hours[d.weekday - 1];
  if (!d.isValid || !hours || c.closed.includes(date)) return [];
  const [a, b] = hours
    .split("-")
    .map((t) => DateTime.fromISO(date + "T" + t, { zone }));
  const tables = c.tables
    .filter(
      (t) =>
        t.enabled &&
        t.capacity >= n &&
        t.area === area &&
        (!seat || seat === t.id),
    )
    .sort((x, y) => x.capacity - y.capacity);
  const result = [];
  for (
    let s = a;
    s.plus({ minutes: c.duration }) <= b;
    s = s.plus({ minutes: 30 })
  ) {
    if (s.toMillis() <= Date.now()) continue;
    const start = s.toJSDate(),
      end = s.plus({ minutes: c.duration }).toJSDate();
    const free = tables.filter(
      (t) =>
        !rows.some((r) => r.seat === t.id && r.start < end && r.end > start),
    );
    if (free.length)
      result.push({ start, end, time: s.toFormat("HH:mm"), seat: free[0].id });
  }
  return result;
}
