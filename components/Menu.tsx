"use client";

import type { PointerEvent } from "react";
import { CATEGORIES, MENU, type Category } from "@/data/menu";
import WhatsAppButton from "./WhatsAppButton";

const euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

/** Trennt „… Allergene: A,H“ / „… Zusatzstoffe/Allergene: 1,A,H“ / „… Zusatzstoffe: 1,8“ vom Beschreibungstext. */
function splitAllergens(description: string): { text: string; allergens?: string } {
  const m = description.match(/^(.*?)\s*((?:Zusatzstoffe\/Allergene|Allergene|Zusatzstoffe):\s*.+)$/);
  return m ? { text: m[1], allergens: m[2] } : { text: description };
}

const slug = (c: Category) =>
  "kat-" + c.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/[^a-z0-9]+/g, "-");

export default function Menu() {
  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const tilt = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || reduce()) return;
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
    <>
      <div className="tabs" role="navigation" aria-label="Kategorien der Speisekarte">
        {CATEGORIES.map((c) => (
          <a key={c} href={`#${slug(c)}`}>
            {c}
          </a>
        ))}
      </div>

      <div className="menu-cta">
        <WhatsAppButton label="Per WhatsApp bestellen" />
      </div>

      {CATEGORIES.map((c) => (
        <section className="menu-cat" id={slug(c)} key={c} aria-labelledby={`${slug(c)}-h`}>
          <h3 id={`${slug(c)}-h`}>{c}</h3>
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
    </>
  );
}
