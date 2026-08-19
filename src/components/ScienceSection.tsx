"use client";

import Image from "next/image";
import { forwardRef } from "react";

const CARDS = [
  { id: "01", label: "Graphic Design", src: "/Sciences/Graphic Design.png" },
  { id: "02", label: "Web Design", src: "/Sciences/Web Design.png" },
  { id: "03", label: "Internal Tools", src: "/Sciences/Business Tools.png" },
  {
    id: "04",
    label: "Full-Stack Development",
    src: "/Sciences/Full Stack Dev.png",
  },
];

const CORNERS = ["tl", "tr", "bl", "br"] as const;

const ScienceSection = forwardRef<HTMLElement>(function ScienceSection(
  _props,
  ref
) {
  return (
    <section
      ref={ref}
      id="science"
      className="science"
      aria-label="The science we curate for you"
    >
      <div className="science-crt" aria-hidden="true" />

      <h2 className="science-title" data-reveal>
        The Science We Curate For You
      </h2>
      <p className="science-sub" data-reveal aria-hidden="true">
        04 disciplines --------------- one department //
      </p>

      {/*
        Sticky stack: all cards pin at the same top offset inside this one
        parent, so each later card slides up over the previous. No overflow
        property may appear on .science or .science-cards — it kills sticky.
      */}
      <div className="science-cards">
        {CARDS.map((card) => (
          <article key={card.label} className="science-card">
            {CORNERS.map((c) => (
              <span
                key={c}
                className={`science-corner science-corner--${c}`}
                aria-hidden="true"
              />
            ))}

            <div className="science-card-label">
              <p className="science-card-meta" aria-hidden="true">
                <span>SCI.{card.id}</span>
                <span className="science-card-meta-rule" />
                <span>/ 04</span>
              </p>

              <div className="science-card-title">
                <span className="science-card-ghost" aria-hidden="true">
                  {card.id}
                </span>
                <h3>{card.label}</h3>
              </div>

              <p className="science-card-tag" aria-hidden="true">
                Retained Creative Department //
              </p>
            </div>

            <div className="science-card-media">
              <Image
                src={card.src}
                alt={card.label}
                fill
                sizes="(max-width: 900px) 92vw, 46vw"
                quality={82}
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
});

export default ScienceSection;
