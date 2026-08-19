"use client";

import { forwardRef, type ReactNode } from "react";

const MARQUEE = "VOIDFORM · ";

type AboutSectionProps = {
  /** Slot for the blue band-wipe overlay — ScrollExperience owns its refs */
  tail?: ReactNode;
};

/**
 * Splits copy into word spans the scroll loop can sweep through.
 * The space lives BETWEEN spans: inline-block trims a trailing space
 * inside the span, which would weld the words together.
 */
function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <span key={i}>
          <span className="w">{word}</span>{" "}
        </span>
      ))}
    </>
  );
}

function LinkArrow() {
  return (
    <svg
      className="link-arrow"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M7 17 L17 7 M9 7 h8 v8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

const AboutSection = forwardRef<HTMLElement, AboutSectionProps>(
  function AboutSection({ tail }, ref) {
    const units = Array.from({ length: 12 }, () => MARQUEE);

  return (
    <section
      ref={ref}
      id="about"
      className="about"
      aria-label="About VoidForm"
    >
      <div className="about-crt" aria-hidden="true" />

      <div className="about-marquee-band" aria-hidden="true">
        <div className="about-marquee-track">
          <div className="about-marquee-group">
            {units.map((text, i) => (
              <span key={`a-${i}`} className="about-marquee-text">
                {text}
              </span>
            ))}
          </div>
          <div className="about-marquee-group">
            {units.map((text, i) => (
              <span key={`b-${i}`} className="about-marquee-text">
                {text}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="about-body">
        <div className="about-main">
          <p className="about-block about-lead" data-reveal-words>
            <Words text="Do you need top-tier creative talent without the headaches?" />
            <br />
            <Words text="Design is crucial for communication, brand identity, and user experience, directly affecting your success. However, finding the right design solution can be challenging. Full-time designers are costly, freelancers unreliable, and typical agencies might not match your pace or pricing needs." />
          </p>

          <div className="about-block">
            <h2 className="about-heading" data-reveal-words>
              <Words text="Is it a headache?" />
            </h2>
            <p className="about-paragraph" data-reveal-words>
              <Words text="Do you need top-tier creative talent without the headaches? Design is crucial for communication, brand identity, and user experience, directly affecting your success. However, finding the right design solution can be challenging." />
            </p>
          </div>

          <div className="about-block about-solution">
            <h2 className="about-heading" data-reveal-words>
              <Words text="There's a better way" />
            </h2>
            <div className="about-paragraph-stack">
              <p className="about-paragraph" data-reveal-words>
                <Words text="VoidForm is the creative backbone for startups and established companies. Our team of seasoned designers, strategists and writers integrates with yours, offering unlimited design at predictable costs. Our model is simple and flexible; request design, set priorities, we execute." />
              </p>
              <p className="about-paragraph" data-reveal-words>
                <Words text="We offer top-tier creative talent without the headaches. Our team of senior designers, strategists, and copywriters becomes yours—minus the bloated costs and unpredictability." />
              </p>
            </div>
          </div>

          <div className="about-links" data-reveal>
            <a href="#start" className="about-link-row">
              <span>Get started</span>
              <LinkArrow />
            </a>
            <a href="#pricing" className="about-link-row">
              <span>view pricing</span>
              <LinkArrow />
            </a>
          </div>
        </div>
      </div>

      {tail}
    </section>
  );
  }
);

export default AboutSection;
