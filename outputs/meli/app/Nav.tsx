"use client";
import { useEffect, useState } from "react";
import { CalendarDays, X, Phone } from "lucide-react";
export const links = [
  ["Ballina", "/#ballina"],
  ["Rreth Nesh", "/#rreth"],
  ["Menyja", "/menyja"],
  ["Galeria", "/#galeria"],
  ["Kontakti", "/#kontakti"],
];
export function Logo() {
  return (
    <a href="/" className="logo">
      MELI<small>RESTAURANT</small>
    </a>
  );
}
export function Reserve() {
  return (
    <a className="btn" href="/#rezervo">
      <CalendarDays size={18} />
      Rezervo Tavolinën
    </a>
  );
}
export function Nav({ menu = false, phone = "" }) {
  const [open, set] = useState(false),
    [scroll, sc] = useState(false),
    [active, act] = useState(0),
    [hide, h] = useState(false);
  useEffect(() => {
    function check() {
      sc(scrollY > 50);
      if (!menu) {
        let a = 0;
        links.forEach(([, url], i) => {
          if (
            (document.getElementById(url.slice(2))?.getBoundingClientRect()
              .top ?? 999) > 150
          )
            return;
          a = i;
        });
        act(
          scrollY + innerHeight >= document.documentElement.scrollHeight - 3
            ? 4
            : a,
        );
        h(
          (document.getElementById("rezervo")?.getBoundingClientRect().top ??
            999) < innerHeight,
        );
      }
    }
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape") set(false);
    }
    check();
    window.addEventListener("scroll", check);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("keydown", esc);
    };
  }, [menu]);
  return (
    <>
      <header
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) set(false);
        }}
        className={(scroll || menu ? "solid " : "") + (open ? "opened" : "")}
      >
        <Logo />
        <nav>
          {links.map(([label, href], i) => (
            <a
              className={i === (menu ? 2 : active) ? "current" : ""}
              key={href}
              href={href}
            >
              {label}
            </a>
          ))}
          <Reserve />
        </nav>
        <a className="booklink" href="/#rezervo">
          <CalendarDays size={17} /> Rezervo
        </a>
        <button
          aria-label="Navigimi"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          {open ? (
            <X />
          ) : (
            <span className="hamb">
              <i />
              <i />
            </span>
          )}
        </button>
      </header>
      {!hide && !open && (
        <aside>
          {phone && (
            <a aria-label="Telefononi" href={"tel:" + phone}>
              <Phone />
            </a>
          )}
          <Reserve />
        </aside>
      )}
    </>
  );
}
