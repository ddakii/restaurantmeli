"use client";
import { useState, useRef, useEffect } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ChevronDown,
  Sparkles,
  Beef,
  CookingPot,
  HandHeart,
  ArrowLeft,
  ArrowRight,
  X,
  Utensils,
  MapPin,
} from "lucide-react";
import Image from "next/image";
import { Config, defaults, price, days } from "../lib/defaults";
import { Nav, Reserve, links } from "./Nav";
import Booking from "./Booking";
const slides = ["/6.webp", "/7.webp", "/3.webp"];
function Hero() {
  const reduce = useReducedMotion(),
    [index, set] = useState(0);
  const scene = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll(),
    y = useTransform(scrollY, [0, 1100], [0, 160]);
  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(() => {
      const imgs = scene.current?.querySelectorAll("img");
      if (!imgs || document.hidden) return;
      set((i) => {
        for (let j = 1; j < slides.length; j++) {
          const n = (i + j) % slides.length;
          if (imgs[n]?.complete && imgs[n].naturalWidth) return n;
        }
        return i;
      });
    }, 7200);
    return () => clearInterval(timer);
  }, [reduce]);
  return (
    <section id="ballina" className="hero">
      <motion.div ref={scene} className="scene" style={{ y: reduce ? 0 : y }}>
        {slides.map((s, i) => (
          <Image
            loading="eager"
            fetchPriority={i === 0 ? "high" : "auto"}
            onError={(e) => {
              if (e.currentTarget.classList.contains("show"))
                set((i + 1) % slides.length);
            }}
            unoptimized
            fill
            key={s}
            className={index === i ? "show" : ""}
            src={s}
            alt=""
          />
        ))}
      </motion.div>
      <div className="fillet" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="headline">
        <div className="kicker">Restaurant Meli</div>
        <h1>
          Shije që mbetet
          <br />
          <em>në kujtesë..</em>
        </h1>
        <div className="engraving" aria-hidden="true" />
        <p>
          Tradita shqiptare, përbërës të përzgjedhur dhe një përvojë e veçantë
          në çdo tryezë.
        </p>
        <div className="actions">
          <Reserve />
          <a className="btn outline" href="/menyja">
            <Utensils size={17} /> Zbulo Menynë
          </a>
        </div>
      </div>
      <div className="controls">
        <a href="#rreth" aria-label="Lëviz poshtë">
          <ChevronDown size={23} />
        </a>
      </div>
    </section>
  );
}
function Photo({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="photo">
      <Image
        unoptimized
        fill
        src={src}
        alt={alt}
        onError={(e) => {
          const img = e.currentTarget;
          if (!img.dataset.retry) {
            img.dataset.retry = "1";
            setTimeout(() => (img.src = src), 800);
          } else img.src = "/6.webp";
        }}
      />
    </div>
  );
}
function Gallery({ images }: { images: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null),
    [i, set] = useState(0),
    start = useRef(0);
  function go(by: number) {
    set((i + by + images.length) % images.length);
  }
  if (!images.length) return null;
  return (
    <section className="pad" id="galeria">
      <div className="kicker">Galeria</div>
      <h2>
        Momente <em>në Meli</em>
      </h2>
      <div className="engraving" aria-hidden="true" />
      <div className="gridPhotos">
        {images.map((s, j) => (
          <button
            key={j}
            onClick={() => {
              set(j);
              dialog.current?.showModal();
            }}
          >
            <Photo src={s} alt={"Restaurant Meli · Pamja " + (j + 1)} />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(-1);
          if (e.key === "ArrowRight") go(1);
        }}
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - start.current;
          if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
        }}
      >
        <button aria-label="Mbyll" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <button aria-label="Mbrapa" onClick={() => go(-1)}>
          <ArrowLeft />
        </button>
        <img key={images[i]} src={images[i]} alt={"Pamja " + (i + 1)} />
        <button aria-label="Para" onClick={() => go(1)}>
          <ArrowRight />
        </button>
      </dialog>
    </section>
  );
}
export default function Home({ c, today }: { c: Config; today: string }) {
  const sig = c.categories
    .flatMap((x) => x.items)
    .filter((x) => x.available && x.signature);
  const address = encodeURIComponent(c.address);
  const mapsLink = c.address === defaults.address
    ? "https://maps.app.goo.gl/NAbFKA76KS65LLkJA?g_st=ic"
    : "https://www.google.com/maps/dir/?api=1&destination=" + address;
  return (
    <>
      <Nav phone={c.phone} />
      <main className="house">
        <Hero />
        <section className="pad split" id="rreth">
          <Photo src="/3.webp" alt="Tryezat në sallën e restorantit" />
          <article>
            <div className="kicker">Rreth nesh</div>
            <h2>
              Tradita jonë.
              <br />
              <em>Mikpritja juaj.</em>
            </h2>
            <p>
              Te Meli, mikpritja nis me një tryezë të shtruar me kujdes. Drita e
              ngrohtë dhe qetësia e sallës ju ftojnë të rrini edhe pak, derisa
              biseda të mbarojë vetë.
            </p>
            <p>
              Në kuzhinë, çdo përbërës ka kohën e vet. Perimet e freskëta i
              presim pak para shërbimit, mishin e lëmë të pushojë pas pjekjes
              dhe tavën e sjellim ende të nxehtë, për ta ndarë me njerëzit tuaj.
            </p>
            <a className="line" href="/menyja">
              Zbuloni menynë <ArrowRight />
            </a>
          </article>
        </section>
        {sig.length > 0 && (
          <section className="pad dishes">
            <div className="kicker">Nga kuzhina jonë</div>
            <h2>
              Specialitetet <em>e Shtëpisë</em>
            </h2>
            <div className="engraving" aria-hidden="true" />
            <div className="dishgrid">
              {sig.map((x, i) => (
                <a href="/menyja" key={i}>
                  {x.image && <Photo src={x.image} alt={x.name} />}
                  <h3>
                    {x.name}
                    <small>{price(x.price)}</small>
                  </h3>
                  <p>{x.description}</p>
                </a>
              ))}
            </div>
            <a className="line" href="/menyja">
              Shfletoni menynë <ArrowRight />
            </a>
          </section>
        )}
        <section className="experience">
          <Photo src="/0.webp" alt="Restaurant Meli në mbrëmje" />
          <div>
            {[
              "Atmosferë elegante",
              "Mish i përzgjedhur",
              "Kuzhinë tradicionale",
              "Mikpritje shqiptare",
            ].map((x, i) => {
              const Icon = [Sparkles, Beef, CookingPot, HandHeart][i];
              return (
                <span key={x}>
                  <Icon size={32} />
                  {x}
                </span>
              );
            })}
          </div>
        </section>
        <Gallery images={c.gallery} />
        <section id="rezervo" className="pad split wine">
          <article>
            <div className="kicker">Rezervime</div>
            <h2>
              Një tryezë
              <br />
              <em>ju pret.</em>
            </h2>
            <p>
              Zgjidhni ditën, orën dhe vendin tuaj të preferuar. Do t’ju
              kontaktojmë për konfirmim.
            </p>
          </article>
          <Booking today={today} tables={c.tables} />
        </section>
      </main>
      <footer id="kontakti">
        <div>
          <img width="150" src="/8.webp" alt={c.name} />
          {links.map(([l, u]) => (
            <a key={l} href={u}>
              {l}
            </a>
          ))}
        </div>
        <div>
          <h3>Kontakti</h3>
          {c.address && (
            <a href={mapsLink}>
              <MapPin size={18} aria-hidden="true" />
              <span>{c.address}<br />Hapeni në Google Maps</span>
            </a>
          )}
          {c.phone && <a href={"tel:" + c.phone}>{c.phone}</a>}
          {c.email && <a href={"mailto:" + c.email}>{c.email}</a>}
          {c.instagram && <a href={c.instagram}>Instagram</a>}
          {c.facebook && <a href={c.facebook}>Facebook</a>}
          {!c.phone && !c.email && <a href="#rezervo">Rezervoni online</a>}
        </div>
        <div>
          <h3>Orari</h3>
          {days.map((d, i) => (
            <div key={d}>
              <span>{d}</span>
              <span>{c.hours[i] || "Mbyllur"}</span>
            </div>
          ))}
        </div>
        {c.address && (
          <iframe
            loading="lazy"
            title="Vendndodhja"
            src={"https://maps.google.com/maps?q=" + address + "&output=embed"}
          />
        )}
        <small>
          <div className="engraving" aria-hidden="true" />©{" "}
          {new Date().getFullYear()} {c.name}
        </small>
      </footer>
    </>
  );
}
