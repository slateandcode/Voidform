import Image from "next/image";
import ColorBlockTrail from "./ColorBlockTrail";

const MARQUEE_PHRASE = "DESIGNING · DEVELOPING · ";

export default function Hero() {
  // Two identical groups so translateX(-50%) loops cleanly
  const units = Array.from({ length: 8 }, () => MARQUEE_PHRASE);

  return (
    <section className="hero" aria-label="VoidForm hero">
      {/* Mouse-driven color filter blocks (px.push-style) */}
      <ColorBlockTrail />

      {/* Continuous blue top: nav + spacer + ruled marquee (matches Figma) */}
      <div className="blue-zone">
        <header className="header">
          <a href="/" className="logo">
            VoidForm
          </a>

          <nav className="nav" aria-label="Primary">
            <a href="#index">Index</a>
            <a href="#about">About</a>
            <a href="#journal">Journal</a>
          </nav>

          <div className="header-actions">
            <span className="header-rule" aria-hidden="true" />
            <a href="#start" className="cta">
              Get Started
            </a>
            <span
              className="status-dot"
              title="Department open"
              aria-label="Department is open"
            />
          </div>
        </header>

        <div className="blue-spacer" aria-hidden="true" />

        <div className="marquee-band" aria-hidden="true">
          <div className="marquee-track">
            <div className="marquee-group">
              {units.map((text, i) => (
                <span key={`a-${i}`} className="marquee-text">
                  {text}
                </span>
              ))}
            </div>
            <div className="marquee-group">
              {units.map((text, i) => (
                <span key={`b-${i}`} className="marquee-text">
                  {text}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="stage">
        <div className="stage-bg" aria-hidden="true">
          <Image
            src="/filming.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            quality={92}
          />
          <div className="stage-silhouette" />
          <div className="stage-blue" />
          <div className="stage-halftone" />
          <div className="stage-vignette" />
        </div>

        <div className="stage-footer">
          <div className="demo-block">
            <a
              href="#showreel"
              className="demo-thumb"
              aria-label="Play 2022 showreel demo"
            >
              <Image
                src="/showreel.png"
                alt="2022 Showreel — FilmLaab"
                fill
                sizes="200px"
                quality={90}
              />
            </a>
            <p className="scroll-cue">
              <span>SCROLL DOWN TO</span>
              <span>ACCESS THE DEPARTMENT</span>
            </p>
          </div>

          <div className="manifesto">
            <p className="manifesto-meta">
              v.02 --------------- Welcome to VoidForm --------------- //
            </p>
            <p className="manifesto-body">
              The department is open. We operate as a retained creative
              department
              <br />— structured, accountable, and productive from day one. A
              flat
              <br />
              monthly rate, a dedicated team, and work that moves at
              <br />
              speed.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
