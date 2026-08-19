"use client";

import Image from "next/image";
import { forwardRef } from "react";

/*
  Literal spaces in /public paths — next/image's default loader encodes
  them itself; pre-encoding (%20) double-encodes and 404s.
*/
const BANNERS = [
  {
    src: "/Created Banners/Untold Archives Website Banner.jpeg",
    alt: "Untold Archives website",
  },
  {
    src: "/Created Banners/Kairos K-01 Website Banner.png",
    alt: "Kairos K-01 website",
  },
  {
    src: "/Created Banners/Virdis Supplement Website Banner.png",
    alt: "Virdis Supplement website",
  },
  {
    src: "/Created Banners/MubarakAuto Website Banner.png",
    alt: "Mubarak Auto website",
  },
  {
    src: "/Created Banners/Studio Website.png",
    alt: "Studio website",
  },
  {
    src: "/Created Banners/Crescent Car Check Website Banner.png",
    alt: "Crescent Car Check website",
  },
];

function BannerGroup({ hidden }: { hidden?: boolean }) {
  return (
    <div className="why-carousel-group" aria-hidden={hidden || undefined}>
      {BANNERS.map((b) => (
        <div key={b.src} className="why-carousel-item">
          <Image
            src={b.src}
            alt={hidden ? "" : b.alt}
            fill
            sizes="(max-width: 900px) 70vw, 680px"
            quality={82}
          />
        </div>
      ))}
    </div>
  );
}

const WhySection = forwardRef<HTMLElement>(function WhySection(_props, ref) {
  return (
    <section ref={ref} id="why" className="why" aria-label="Why VoidForm">
      <div className="why-head">
        <h2 className="why-title" data-reveal>
          Why Voidform?
        </h2>
        <p className="why-copy" data-reveal>
          Voidform delivers everything your company
          <br />
          -your business-your team needs
          <br />
          Without overpriced agency numbers and
          <br />
          undertrained freelance workers
        </p>
      </div>

      <div className="why-carousel" data-reveal>
        <div className="why-carousel-track">
          <BannerGroup />
          <BannerGroup hidden />
        </div>
      </div>

      <div className="why-works" data-reveal>
        <p className="why-works-label">
          <span className="why-works-dot" aria-hidden="true" />
          Our Works
        </p>
        <p className="why-works-copy">
          Our work moves fast, you will never have to worry about any delays.
          Each project is shaped around what your team needs next, from sharp
          visual direction to polished assets built for everyday use. The
          result is design that feels considered, useful, and ready to keep
          moving across launches, updates, and future creative pushes.
        </p>
      </div>
    </section>
  );
});

export default WhySection;
