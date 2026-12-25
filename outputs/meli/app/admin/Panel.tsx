"use client";
import { useEffect, useState } from "react";
import { DateTime } from "luxon";
import { api } from "../../lib/client";
import { Config, areas, statuses, days } from "../../lib/defaults";
import type { Booking } from "@prisma/client";
import {
  LayoutDashboard,
  CalendarDays,
  Armchair,
  BookOpen,
  Settings2,
  Images,
  LogOut,
  Users,
  Clock3,
  CalendarCheck,
  Plus,
  ExternalLink,
  CalendarClock,
} from "lucide-react";
import photos from "../../lib/photos.json";
import "./panel.css";
const icons = [
  LayoutDashboard,
  CalendarDays,
  Armchair,
  BookOpen,
  Settings2,
  Images,
];
const metrics = [CalendarDays, CalendarCheck, Users, Clock3, Armchair];
const zone = "Europe/Belgrade";
type Row = Omit<Booking, "token" | "start" | "end" | "updated"> & {
  start: string;
  end: string;
  updated: string;
};
type State = { data: Config; version: number; rows: Row[] };
const local = (iso: string) => DateTime.fromISO(iso, { zone });
const tabs = [
  "Pasqyra",
  "Rezervimet",
  "Tavolinat",
  "Menyja",
  "Cilësimet",
  "Galeria",
];
export default function Panel({
  signed,
  today,
}: {
  signed: boolean;
  today: string;
}) {
  const [state, set] = useState<State>(),
    [tab, select] = useState(0),
    [msg, tell] = useState(""),
    [loading, busy] = useState(false);
  const [date, day] = useState(today),
    [week, view] = useState(false),
    [search, find] = useState(""),
    [filter, status] = useState(""),
    [all, show] = useState(false),
    [edit, open] = useState<Partial<Row>>(),
    [cat, choose] = useState(0);
  async function run(fn: () => Promise<void>) {
    busy(true);
    tell("");
    try {
      await fn();
    } catch (e) {
      tell((e as Error).message);
    } finally {
      busy(false);
    }
  }
  async function refresh() {
    set(await api("dashboard"));
  }
  useEffect(() => {
    if (signed) run(refresh);
  }, [signed]);
  const message = <div role="status">{loading ? "Duke ngarkuar…" : msg}</div>;
  if (!signed)
    return (
      <main className="login wine">
        <form
          className="paper max-w-md mx-auto"
          onSubmit={(e) => {
            e.preventDefault();
            const p = new FormData(e.currentTarget).get("password");
            run(async () => {
              await api("login", p);
              location.reload();
            });
          }}
        >
          <a href="/" className="logo">
            MELI<small>RESTAURANT</small>
          </a>
          <div className="engraving" />
          <h3>Administrimi</h3>
          <label>
            Fjalëkalimi
            <input
              autoComplete="current-password"
              required
              name="password"
              type="password"
            />
          </label>
          <button className="btn">Hyr</button>
          {message}
        </form>
      </main>
    );
  if (!state)
    return (
      <main className="pad">
        {message}
        <button onClick={() => location.reload()}>Riprovo</button>
      </main>
    );
  const { data: c, rows, version } = state;
  function change(fn: () => void) {
    fn();
    set({ ...state! });
    tell("Ndryshime të paruajtura");
  }
  function field(label: string, obj: any, k: string, type = "text") {
    return (
      <label>
        {type !== "checkbox" && label}
        <input
          type={type}
          step={type === "number" ? "any" : undefined}
          value={type === "checkbox" ? undefined : obj[k]}
          checked={type === "checkbox" ? obj[k] : undefined}
          onChange={(e) =>
            change(
              () =>
                (obj[k] =
                  type === "checkbox"
                    ? e.target.checked
                    : type === "number"
                      ? +e.target.value
                      : e.target.value),
            )
          }
        />
        {type === "checkbox" && label}
      </label>
    );
  }
  function upload(cb: (s: string) => void) {
    return (
      <label>
        Ngarko fotografi
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            run(async () => {
              const data = new FormData();
              data.append("file", file);
              const res = await fetch("/api", { method: "POST", body: data });
              const j = await res.json();
              if (!res.ok) throw Error(j.error);
              change(() => cb(j.url));
            });
          }}
        />
      </label>
    );
  }
  const active = rows.filter((r) => r.status < 2),
    now = Date.now(),
    free = (s: string) =>
      !active.some(
        (r) =>
          r.seat === s && Date.parse(r.start) <= now && Date.parse(r.end) > now,
      );
  const on = (r: Row, d: string) => local(r.start).toISODate() === d;
  const chart = Array.from({ length: 7 }, (_, i) =>
    local(today).startOf("week").plus({ days: i }).toISODate()!,
  );
  const dates = week
    ? chart.map((_, i) =>
        local(date).startOf("week").plus({ days: i }).toISODate()!,
      )
    : [date];
  const filtered = rows.filter(
    (r) =>
      (!filter || r.status === +filter) &&
      [r.name, r.phone, r.id, r.email]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const group = c.categories[cat];
  const volume = chart.map(
    (d) => rows.filter((r) => on(r, d) && ![2, 5].includes(r.status)).length,
  );
  const pending = active.filter((r) => r.status === 0);
  const freeCount = c.tables.filter((t) => t.enabled && free(t.id)).length;
  const statusText = (t: Config["tables"][number]) =>
    !t.enabled ? "Joaktive" : free(t.id) ? "E lirë" : "E zënë";
  const stamp = local(today).setLocale("sq").toFormat("dd LLLL yyyy");
  function listing(list: Row[]) {
    return list.length ? (
      list.map((r) => (
        <button
          className="entry"
          key={r.id}
          onClick={() => {
            select(1);
            open(r);
          }}
        >
          <time>
            {local(r.start).toFormat("HH:mm")}
            <small>{local(r.start).toFormat("dd.MM.yyyy")}</small>
          </time>
          <span>
            <b>{r.name}</b>
            <small>
              {r.guests} veta · {r.seat} · {r.phone}
            </small>
          </span>
          <em data-status={r.status}>{statuses[r.status]}</em>
        </button>
      ))
    ) : (
      <div className="vacant">
        <CalendarClock size={30} />
        <p>Pa rezervime</p>
      </div>
    );
  }
  return (
    <main className="panel">
      <div className="rail">
        <a className="logo" href="/">
          MELI<small>RESTAURANT</small>
        </a>
        <div className="engraving" />
        <div className="railTabs">
          {tabs.map((t, i) => {
            const Icon = icons[i];
            return (
              <button
                key={i}
                className={tab === i ? "selected" : ""}
                onClick={() => {
                  select(i);
                  open(undefined);
                }}
              >
                <Icon size={20} />
                {t}
                {i === 1 && pending.length > 0 && <span>{pending.length}</span>}
              </button>
            );
          })}
        </div>
        <a href="/" className="toSite">
          <ExternalLink size={18} />
          Faqja e restorantit
        </a>
        <button
          onClick={() =>
            run(async () => {
              await api("logout");
              location.reload();
            })
          }
        >
          <LogOut size={18} />
          Dil
        </button>
      </div>
      <div className="workspace">
        <div className="notice">
          <div className="dateMark">
            {days[local(today).weekday - 1]} · {stamp}
          </div>
          {message}
          {tab === 0 && (
            <button
              className="btn"
              onClick={() => {
                day(today);
                select(1);
                open({});
              }}
            >
              <Plus size={17} />
              Rezervim i ri
            </button>
          )}
          {tab >= 2 && (
            <button
              className="btn"
              disabled={loading}
              onClick={() =>
                run(async () => {
                  await api("save", { version, data: c });
                  await refresh();
                  tell("Ndryshimet u ruajtën");
                })
              }
            >
              Ruaj ndryshimet
            </button>
          )}
        </div>
        <h2>{tabs[tab]}</h2>
        {tab === 0 && (
          <>
            <div className="numbers">
              {[
                rows.filter((r) => on(r, today) && ![2, 5].includes(r.status))
                  .length,
                active.filter((r) => Date.parse(r.start) > now).length,
                active
                  .filter((r) => on(r, today))
                  .reduce((s, r) => s + r.guests, 0),
                active.filter((r) => !r.status).length,
                c.tables.filter((t) => t.enabled && free(t.id)).length,
              ].map((v, i) => {
                const Metric = metrics[i];
                return (
                  <article key={i}>
                    <Metric size={23} />
                    <h3>{v}</h3>
                    {
                      [
                        "Rezervimet e sotme",
                        "Rezervimet e ardhshme",
                        "Klientë sot",
                        "Në pritje",
                        "Tavolina të lira tani",
                      ][i]
                    }
                  </article>
                );
              })}
            </div>
            <div className="overview">
              <section>
                <h3>Këtë javë</h3>
                <div className="weekplot">
                  {chart.map((d, i) => (
                    <button
                      className={today === d ? "now" : ""}
                      key={d}
                      aria-label={days[i] + " · " + d + " · " + volume[i]}
                      onClick={() => {
                        day(d);
                        select(1);
                        show(false);
                        view(false);
                        find("");
                        status("");
                      }}
                    >
                      <strong>{volume[i]}</strong>
                      <span>
                        <i
                          style={{
                            height:
                              (100 * volume[i]) / Math.max(1, ...volume) + "%",
                          }}
                        />
                      </span>
                      <b>
                        {["Hën", "Mar", "Mër", "Enj", "Pre", "Sht", "Die"][i]}
                      </b>
                      <small>{local(d).toFormat("dd")}</small>
                    </button>
                  ))}
                </div>
              </section>
              <section>
                <h3>
                  Tavolinat <small>{freeCount} të lira tani</small>
                </h3>
                <div className="seats">
                  {c.tables.map((t, i) => (
                    <button
                      key={i}
                      data-open={
                        t.enabled ? (free(t.id) ? "yes" : "no") : "off"
                      }
                      onClick={() => select(2)}
                      title={t.area + " · " + statusText(t)}
                    >
                      <Armchair size={17} />
                      {t.id}
                    </button>
                  ))}
                </div>
                <div className="key">
                  <span>E lirë</span>
                  <span>E zënë</span>
                  <span>Joaktive</span>
                </div>
              </section>
            </div>
            <section className="pending">
              <h3>
                Në pritje <small>{pending.length}</small>
              </h3>
              {listing(pending)}
            </section>
          </>
        )}
        {tab === 1 && (
          <>
            {edit ? (
              <form
                key={edit.id || "new"}
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = Object.fromEntries(
                    new FormData(e.currentTarget),
                  );
                  run(async () => {
                    await api("edit", {
                      ...data,
                      id: edit.id,
                      updated: edit.updated,
                      status: +data.status,
                    });
                    open(undefined);
                    await refresh();
                    tell("Rezervimi u ruajt");
                  });
                }}
              >
                <h3>{edit.id || "Rezervim i ri"}</h3>
                <div className="cards">
                  {[
                    ["date", "Data", "date"],
                    ["time", "Ora", "time"],
                    ["guests", "Numri i personave", "number"],
                    ["name", "Emri dhe mbiemri"],
                    ["phone", "Telefoni"],
                    ["email", "Email", "email"],
                    ["occasion", "Rasti"],
                    ["requests", "Kërkesat"],
                    ["notes", "Shënime të brendshme"],
                  ].map(([k, l, t], i) => (
                    <label key={k}>
                      {l}
                      <input
                        required={i < 5}
                        type={t}
                        name={k}
                        defaultValue={
                          i === 0
                            ? edit.start
                              ? local(edit.start).toISODate()!
                              : date
                            : i === 1
                              ? edit.start
                                ? local(edit.start).toFormat("HH:mm")
                                : "12:00"
                              : (edit[k as keyof Row] ?? (i === 2 ? 2 : ""))
                        }
                      />
                    </label>
                  ))}
                  <label>
                    Ambienti
                    <select name="area" defaultValue={edit.area}>
                      {areas.map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Tavolina
                    <select name="seat" defaultValue={edit.seat}>
                      <option value="">Automatikisht</option>
                      {c.tables.map((t) => (
                        <option value={t.id} key={t.id}>
                          {t.id} · {t.area} · {t.capacity}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Gjendja
                    <select name="status" defaultValue={edit.status}>
                      {statuses.map((s, i) => (
                        <option value={i} key={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <button className="btn" disabled={loading}>
                  Ruaj
                </button>
                <button type="button" onClick={() => open(undefined)}>
                  Mbrapa
                </button>
              </form>
            ) : (
              <>
                <div className="toolbar">
                  <button className="btn" onClick={() => open({})}>
                    + Rezervim
                  </button>
                  <button
                    aria-pressed={!all && !week}
                    onClick={() => {
                      view(false);
                      show(false);
                    }}
                  >
                    Dita
                  </button>
                  <button
                    aria-pressed={!all && week}
                    onClick={() => {
                      view(true);
                      show(false);
                    }}
                  >
                    Java
                  </button>
                  <button aria-pressed={all} onClick={() => show(true)}>
                    Të gjitha
                  </button>
                </div>
                <div className="cards">
                  <label>
                    Kalendari
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => {
                        if (e.target.value) {
                          day(e.target.value);
                          show(false);
                        }
                      }}
                    />
                  </label>
                  <label>
                    Kërko
                    <input
                      value={search}
                      onChange={(e) => find(e.target.value)}
                    />
                  </label>
                  <label>
                    Gjendja
                    <select
                      value={filter}
                      onChange={(e) => status(e.target.value)}
                    >
                      <option value="">Të gjitha</option>
                      {statuses.map((s, i) => (
                        <option key={i} value={i}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {all ? (
                  listing(filtered)
                ) : (
                  <div className="cards">
                    {dates.map((d) => (
                      <article key={d}>
                        {days[local(d).weekday - 1]} · {d}
                        {listing(filtered.filter((r) => on(r, d)))}
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}
        {tab === 2 && (
          <>
            <button
              onClick={() =>
                change(() =>
                  c.tables.push({
                    id: "",
                    capacity: 4,
                    area: areas[0],
                    enabled: true,
                  }),
                )
              }
            >
              + Tavolinë
            </button>
            <div className="cards">
              {c.tables.map((t, i) => (
                <article key={i}>
                  <b
                    style={{
                      color: t.enabled && free(t.id) ? "green" : "maroon",
                    }}
                  >
                    {!t.enabled ? "Joaktive" : free(t.id) ? "E lirë" : "E zënë"}
                  </b>
                  {field("Tavolina", t, "id")}
                  {field("Vende", t, "capacity", "number")}
                  <select
                    aria-label="Ambienti"
                    value={t.area}
                    onChange={(e) => change(() => (t.area = e.target.value))}
                  >
                    {areas.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                  {field("Aktive", t, "enabled", "checkbox")}
                  <button onClick={() => change(() => c.tables.splice(i, 1))}>
                    Hiq
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
        {tab === 3 && (
          <>
            <select
              aria-label="Kategoria"
              value={cat}
              onChange={(e) => choose(+e.target.value)}
            >
              {c.categories.map((g, i) => (
                <option key={i} value={i}>
                  {g.title}
                </option>
              ))}
            </select>
            <button
              onClick={() =>
                change(() => {
                  choose(c.categories.length);
                  c.categories.push({ title: "E re", items: [] });
                })
              }
            >
              + Kategori
            </button>
            {group && (
              <>
                {field("Kategoria", group, "title")}
                <button
                  onClick={() =>
                    confirm("Hiqni kategorinë bashkë me produktet?") &&
                    change(() => {
                      c.categories.splice(cat, 1);
                      choose(0);
                    })
                  }
                >
                  Hiq kategorinë
                </button>
                <button
                  onClick={() =>
                    change(() =>
                      group.items.unshift({
                        name: "",
                        price: 0,
                        description: "",
                        available: true,
                        image: "",
                        signature: false,
                      }),
                    )
                  }
                >
                  + Produkt
                </button>
                <div className="cards">
                  {group.items.map((x, i) => (
                    <article key={i}>
                      {(x.image ||
                        (photos as Record<string, string>)[x.name]) && (
                        <img
                          className="productPhoto"
                          alt={x.name}
                          src={
                            x.image ||
                            (photos as Record<string, string>)[x.name]
                          }
                        />
                      )}
                      {field("Produkti", x, "name")}
                      {field("Çmimi €", x, "price", "number")}
                      {field("Përshkrimi", x, "description")}
                      {field("Në dispozicion", x, "available", "checkbox")}
                      {field("Specialitet", x, "signature", "checkbox")}
                      {upload((url) => (x.image = url))}
                      <button
                        onClick={() => change(() => group.items.splice(i, 1))}
                      >
                        Hiq
                      </button>
                    </article>
                  ))}
                </div>
              </>
            )}
          </>
        )}
        {tab === 4 && (
          <div className="cards">
            <article>
              {[
                "name",
                "address",
                "phone",
                "email",
                "instagram",
                "facebook",
              ].map((k, i) => (
                <div key={k}>
                  {field(
                    [
                      "Emri",
                      "Adresa",
                      "Telefoni",
                      "Email",
                      "Instagram",
                      "Facebook",
                    ][i],
                    c,
                    k,
                  )}
                </div>
              ))}
            </article>
            <article>
              Orari · HH:mm-HH:mm · Lëreni bosh për ditë pushimi
              {days.map((d, i) => (
                <div key={i}>{field(d, c.hours, String(i))}</div>
              ))}
            </article>
            <article>
              {field("Kohëzgjatja në minuta", c, "duration", "number")}
              {field("Ditët e pushimit (YYYY-MM-DD, YYYY-MM-DD)", c, "closed")}
            </article>
          </div>
        )}
        {tab === 5 && (
          <>
            {upload((url) => c.gallery.push(url))}
            <div className="cards">
              {c.gallery.map((s, i) => (
                <article key={i}>
                  <img src={s} alt="" />
                  <button onClick={() => change(() => c.gallery.splice(i, 1))}>
                    Hiq
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
