"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { CATEGORIES, MENU } from "@/data/menu";
import WhatsAppButton from "./WhatsAppButton";

const euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

/** Trennt „… Allergene: A,H“ / „… Zusatzstoffe/Allergene: 1,A,H“ / „… Zusatzstoffe: 1,8“ vom Beschreibungstext. */
function splitAllergens(description: string): { text: string; allergens?: string } {
  const m = description.match(/^(.*?)\s*((?:Zusatzstoffe\/Allergene|Allergene|Zusatzstoffe):\s*.+)$/);
  return m ? { text: m[1], allergens: m[2] } : { text: description };
}

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Menu() {
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  /** Ziel eines Tab-Klicks: solange die Leiste dorthin gleitet, Zwischenstände ignorieren. */
  const targetRef = useRef<number | null>(null);

  /** Höhe der Leiste an die sichtbare Kategorie anpassen (sonst bestimmt Pizza die Höhe aller). */
  const fitHeight = useCallback((i: number) => {
    const track = trackRef.current;
    const panel = track?.children[i] as HTMLElement | undefined;
    if (track && panel) track.style.height = `${panel.offsetHeight}px`;
  }, []);

  // Klebende Tab-Leiste direkt unter der (ebenfalls klebenden) Hauptnavigation.
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>("body > nav");
    if (!nav) return;
    const set = () => rootRef.current?.style.setProperty("--nav-h", `${nav.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(nav);
    return () => ro.disconnect();
  }, []);

  // Wischen/Scrollen in der Leiste -> aktiven Tab nachführen.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const i = Math.round(track.scrollLeft / track.clientWidth);
        if (targetRef.current !== null) {
          if (i !== targetRef.current) return;
          targetRef.current = null;
        }
        setActive((prev) => (prev === i ? prev : Math.max(0, Math.min(CATEGORIES.length - 1, i))));
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Höhe nachziehen, wenn sich die aktive Kategorie oder die Fensterbreite ändert.
  useEffect(() => {
    fitHeight(active);
    const ro = new ResizeObserver(() => fitHeight(active));
    const panel = trackRef.current?.children[active];
    if (panel) ro.observe(panel);
    // aktiven Tab in der (horizontal scrollbaren) Tab-Leiste sichtbar halten
    const tabs = tabsRef.current;
    const btn = tabs?.children[active] as HTMLElement | undefined;
    if (tabs && btn) {
      const left = btn.offsetLeft - (tabs.clientWidth - btn.offsetWidth) / 2;
      tabs.scrollTo({ left, behavior: reduceMotion() ? "auto" : "smooth" });
    }
    return () => ro.disconnect();
  }, [active, fitHeight]);

  const select = (i: number, focus = false) => {
    const track = trackRef.current;
    if (!track) return;
    setActive(i);
    targetRef.current = i;
    window.setTimeout(() => {
      if (targetRef.current === i) targetRef.current = null;
    }, 1200);
    track.scrollTo({ left: i * track.clientWidth, behavior: reduceMotion() ? "auto" : "smooth" });
    // Wer weit unten in einer langen Kategorie ist, landet wieder am Anfang der Karte.
    const root = rootRef.current;
    if (root && root.getBoundingClientRect().top < 0) root.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth" });
    if (focus) (tabsRef.current?.children[i] as HTMLButtonElement | undefined)?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") select((active + 1) % CATEGORIES.length, true);
    if (e.key === "ArrowLeft") select((active - 1 + CATEGORIES.length) % CATEGORIES.length, true);
  };

  const tilt = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || reduceMotion()) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(6px)`;
  };
  const untilt = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.transform = "";
  };

  return (
    <div ref={rootRef} className="menu">
      <div className="tabs" role="tablist" aria-label="Kategorien der Speisekarte" ref={tabsRef} onKeyDown={onKey}>
        {CATEGORIES.map((c, i) => (
          <button
            key={c}
            type="button"
            role="tab"
            id={`tab-${i}`}
            aria-selected={i === active}
            aria-controls={`panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => select(i)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="menu-track" ref={trackRef}>
        {CATEGORIES.map((c, i) => (
          <section
            className="menu-panel"
            key={c}
            id={`panel-${i}`}
            role="tabpanel"
            aria-labelledby={`tab-${i}`}
            aria-hidden={i !== active}
          >
            <div className="grid">
              {MENU.filter((d) => d.category === c).map((d) => {
                const { text, allergens } = splitAllergens(d.description);
                return (
                  <article className="item" key={d.number} onPointerMove={tilt} onPointerLeave={untilt}>
                    <div className="top">
                      <h4>
                        <span className="num">{d.number}</span>
                        {d.name}
                      </h4>
                      <span className="price">{euro.format(d.price)}</span>
                    </div>
                    {text && <p>{text}</p>}
                    {allergens && <p className="allergens">{allergens}</p>}
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <div className="menu-notes">
        <p>Alle Preise in Euro inkl. MwSt.</p>
        <p>Pizza 32 cm.</p>
        <p>Nudelgerichte (40–47) mit Käse überbacken: +1,00 €.</p>
      </div>

      {/* TODO: Legende der Allergene (A, B, C …) und Zusatzstoffe (1, 2, 3 …) von HABO einholen
          (steht meist auf der gedruckten Speisekarte) und hier einfügen. Nicht erfinden. */}
      <section className="menu-legend" aria-labelledby="legende-h">
        <h3 id="legende-h">Allergene &amp; Zusatzstoffe</h3>
        <p>Die Buchstaben und Zahlen bei den Gerichten kennzeichnen Allergene und Zusatzstoffe. Die genaue Erläuterung erhältst du gerne bei uns im Laden.</p>
      </section>

      <div className="menu-cta">
        <WhatsAppButton label="Jetzt per WhatsApp bestellen" />
      </div>
    </div>
  );
}
