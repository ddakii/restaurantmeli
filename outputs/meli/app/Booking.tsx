"use client";
import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { Config, areas } from "../lib/defaults";
import { api } from "../lib/client";
export default function Booking({
  today,
  tables,
}: {
  today: string;
  tables: Config["tables"];
}) {
  const choices = areas.filter((a) =>
    tables.some((t) => t.enabled && t.area === a),
  );
  const { register, watch, setValue, getValues } = useForm({
    defaultValues: {
      area: choices[0],
      date: today,
      guests: tables.some(
        (t) => t.enabled && t.area === choices[0] && t.capacity >= 2,
      )
        ? 2
        : 1,
      time: "",
      name: "",
      phone: "",
      email: "",
      occasion: "",
      requests: "",
    },
  });
  const [date, area, guests, time] = watch(["date", "area", "guests", "time"]);
  const [step, next] = useState(0),
    [error, err] = useState(""),
    [slots, set] = useState<string[] | null>(null),
    [receipt, done] = useState<{ id: string; token: string }>(),
    [loading, busy] = useState(false);
  useEffect(() => {
    if (step) return;
    if (!date || !area) {
      set([]);
      setValue("time", "");
      return;
    }
    let ok = true;
    set(null);
    setValue("time", "");
    err("");
    api("slots", { date, area, guests })
      .then((x) => {
        if (ok) set(x);
      })
      .catch((e) => {
        if (ok) {
          set([]);
          err(e.message);
        }
      });
    return () => {
      ok = false;
    };
  }, [date, area, guests, step, setValue]);
  if (receipt)
    return (
      <article className="paper" role="status">
        <h3>Faleminderit!</h3>
        <p>
          Kërkesa juaj për rezervim është pranuar. Stafi ynë do t’ju kontaktojë
          për konfirmim.
        </p>
        <p>Referenca · {receipt.id}</p>
        <a className="line" href={"/anulo#" + receipt.token}>
          Lidhja private për anulim
        </a>
      </article>
    );
  const max = Math.max(
    0,
    ...tables
      .filter((t) => t.enabled && t.area === area)
      .map((t) => t.capacity),
  );
  if (!max) return <p>Rezervimet nuk janë aktive.</p>;
  const v = getValues();
  return (
    <form
      className="paper"
      onSubmit={async (e) => {
        e.preventDefault();
        err("");
        if (!time) return err("Zgjidhni orën.");
        if (step < 2) return next(step + 1);
        busy(true);
        try {
          done(await api("book", getValues()));
        } catch (e) {
          err((e as Error).message);
        } finally {
          busy(false);
        }
      }}
    >
      <small>HAPI {step + 1} / 3</small>
      <h3>{["Zgjidhni rezervimin", "Të dhënat tuaja", "Konfirmimi"][step]}</h3>
      {step === 0 ? (
        <>
          <div className="pair">
            <label>
              Data
              <input required type="date" min={today} {...register("date")} />
            </label>
            <label>
              Numri i personave
              <select {...register("guests", { valueAsNumber: true })}>
                {Array.from({ length: max }, (_, i) => (
                  <option key={i}>{i + 1}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Ambienti
            <select
              {...register("area", { onChange: () => setValue("guests", 1) })}
            >
              {choices.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </label>
          <label>Ora</label>
          <div className="times">
            {!slots
              ? "Duke kërkuar…"
              : slots.length
                ? slots.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={t === time}
                      onClick={() => setValue("time", t)}
                    >
                      {t}
                    </button>
                  ))
                : !error && "Nuk ka orare të lira. Zgjidhni një datë tjetër."}
          </div>
        </>
      ) : step === 1 ? (
        <>
          <label>
            Emri dhe mbiemri
            <input
              required
              minLength={2}
              autoComplete="name"
              {...register("name")}
            />
          </label>
          <label>
            Numri i telefonit
            <input
              type="tel"
              required
              pattern="[+]?[0-9 ]{7,24}"
              autoComplete="tel"
              {...register("phone")}
            />
          </label>
          <label>
            Email (opsional)
            <input type="email" {...register("email")} />
          </label>
          <label>
            Rasti (opsional)
            <input {...register("occasion")} />
          </label>
          <label>
            Kërkesa të veçanta (opsionale)
            <textarea {...register("requests")} />
          </label>
        </>
      ) : (
        <>
          <p>
            {date.split("-").reverse().join(".")} · {time}
            <br />
            {area} · {guests} veta
          </p>
          <p>
            {v.name} · {v.phone}
            <br />
            {v.email}
            <br />
            {v.occasion} {v.requests}
          </p>
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        {step > 0 && (
          <button
            disabled={loading}
            type="button"
            onClick={() => {
              err("");
              next(step - 1);
            }}
          >
            Mbrapa
          </button>
        )}
        <button className="btn" disabled={loading || (!step && !time)}>
          {loading
            ? "Duke dërguar…"
            : step === 2
              ? "Konfirmo rezervimin"
              : "Vazhdo"}
        </button>
      </div>
    </form>
  );
}
