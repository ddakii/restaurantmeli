"use client";
import { useRef, useState, useEffect } from "react";
import { Search, QrCode, X, Download, ArrowUpRight } from "lucide-react";
import { Config, price } from "../../lib/defaults";
import photos from "../../lib/photos.json";
const clean = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export default function Carte({
  categories,
  qr,
  url,
}: {
  categories: Config["categories"];
  qr: string;
  url: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    [query, set] = useState(""),
    [active, act] = useState(0);
  const groups = categories
    .map((c, i) => ({
      ...c,
      i,
      items: c.items.filter((d) =>
        clean(d.name + " " + d.description + " " + c.title).includes(
          clean(query.trim()),
        ),
      ),
    }))
    .filter((c) => c.items.length);
  useEffect(() => {
    function check() {
      const els = Array.from(document.querySelectorAll<HTMLElement>(".course"));
      const visible =
        els.filter((x) => x.getBoundingClientRect().top <= 210).pop() || els[0];
      if (visible) act(Number(visible.dataset.i));
    }
    check();
    window.addEventListener("scroll", check);
    return () => window.removeEventListener("scroll", check);
  }, [query]);
  useEffect(() => {
    const el = document.querySelector<HTMLElement>(".ribbon .chosen");
    if (el && el.parentElement)
      el.parentElement.scrollLeft =
        el.offsetLeft - el.parentElement.clientWidth / 2 + el.clientWidth / 2;
  }, [active]);
  return (
    <main className="carte">
      <div className="cover">
        <div>
          <div className="kicker">Restaurant Meli</div>
          <h1>Menyja</h1>
        </div>
        <button
          className="qrbutton"
          onClick={() => dialog.current?.showModal()}
        >
          <QrCode size={21} />
          Kodi QR
        </button>
      </div>
      <div className="ribbon">
        {groups.map((g) => (
          <a
            key={g.i}
            className={g.i === active ? "chosen" : ""}
            href={"#m" + g.i}
          >
            {g.title}
          </a>
        ))}
      </div>
      <div className="pages">
        <div className="searchrow">
          <label>
            <Search size={18} />
            <input
              type="search"
              placeholder="Kërkoni në meny…"
              aria-label="Kërkoni në meny"
              value={query}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <a href="#burimet">
            Fotografi ilustruese <ArrowUpRight size={16} />
          </a>
        </div>
        {!groups.length && (
          <p>Nuk u gjet asnjë produkt. Provoni një emër tjetër.</p>
        )}
        {groups.map((g) => (
          <section className="course" id={"m" + g.i} data-i={g.i} key={g.i}>
            <h2>
              <sup>{String(g.i + 1).padStart(2, "0")}</sup>
              {g.title}
            </h2>
            <div className="plates">
              {g.items.map((d, i) => {
                const src =
                  d.image || (photos as Record<string, string>)[d.name];
                return (
                  <article key={d.name + i}>
                    <figure>
                      {src ? (
                        <img
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (!img.dataset.retry) {
                              img.dataset.retry = "1";
                              setTimeout(() => (img.src = src), 800);
                            } else
                              img.closest("figure")?.setAttribute("hidden", "");
                          }}
                          alt={d.name}
                          src={src}
                          loading={g.i === 0 ? "eager" : "lazy"}
                        />
                      ) : (
                        <span>M</span>
                      )}
                    </figure>
                    <div>
                      <h3>{d.name}</h3>
                      <p>
                        {d.available
                          ? d.description
                          : "Nuk është në dispozicion"}
                      </p>
                      <strong>{price(d.price)}</strong>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
        <details id="burimet">
          <summary>Burimet e fotografive</summary>
          <p>
            Fotografitë janë ilustruese. Paraqitja e pjatave në restorant mund
            të ndryshojë.
          </p>
          <a href="/fotografite.html">Autorët dhe licencat ↗</a>
        </details>
      </div>
      <dialog className="qrbox" ref={dialog}>
        <button aria-label="Mbyll" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <h3>Menyja e Melit</h3>
        <p>Skanoni kodin për të hapur menynë.</p>
        <img src={qr} alt="Kodi QR për menynë" />
        <small>{url}</small>
        <a className="btn" download="Meli-QR.png" href={qr}>
          <Download size={17} />
          Shkarko kodin QR
        </a>
      </dialog>
    </main>
  );
}
