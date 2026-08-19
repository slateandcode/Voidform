"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import AboutSection from "./AboutSection";
import ColorBlockTrail from "./ColorBlockTrail";
import FinaleSection from "./FinaleSection";
import ScienceSection from "./ScienceSection";
import WhySection from "./WhySection";

const MARQUEE_PHRASE = "DESIGNING · DEVELOPING · ";

/** px.push uses 10 horizontal bands that scaleY from the bottom */
const BAND_COUNT = 10;

/** Carousel base crawl speed in px/s */
const CAROUSEL_BASE = 52;

/** Scroll velocity (px/s) that adds +1x carousel speed */
const CAROUSEL_VEL_SCALE = 550;

/** Mirrors --stack-top: 12svh in globals.css (.science-cards) */
const STACK_TOP = 0.12;

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Frame-rate independent exponential smooth */
function damp(current: number, target: number, lambda: number, dt: number) {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}

/**
 * px.push band scale: bottom bars open first, top last.
 * reverseIndex 0 = bottom band, BAND_COUNT-1 = top band.
 */
function bandScale(progress: number, bandIndexFromTop: number) {
  const fromBottom = BAND_COUNT - 1 - bandIndexFromTop;
  // Stagger recovered from sampling pxpush.com (~0.55 of progress spans all starts)
  const stagger = 0.055;
  const duration = 0.48;
  const start = fromBottom * stagger;
  const local = clamp((progress - start) / duration, 0, 1);
  // ease-out so each bar fills fast then soft-lands (matches their curves)
  return easeOutCubic(local);
}

export default function ScrollExperience() {
  const aboutRef = useRef<HTMLElement>(null);
  const whyRef = useRef<HTMLElement>(null);
  const scienceRef = useRef<HTMLElement>(null);
  const finaleRef = useRef<HTMLElement>(null);
  const wipeRef = useRef<HTMLDivElement>(null);
  const wipe2Ref = useRef<HTMLDivElement>(null);
  const bandRefs = useRef<(HTMLDivElement | null)[]>([]);
  const band2Refs = useRef<(HTMLDivElement | null)[]>([]);

  const units = Array.from({ length: 8 }, () => MARQUEE_PHRASE);

  useEffect(() => {
    const about = aboutRef.current;
    const why = whyRef.current;
    const science = scienceRef.current;
    const finale = finaleRef.current;

    /* Static content — query moving parts once */
    const sections = [about, why, science, finale];
    const revealNodes: { node: HTMLElement; stagger: number }[] = [];
    sections.forEach((sec) => {
      /* Stagger index resets per section so late sections aren't over-delayed */
      sec
        ?.querySelectorAll<HTMLElement>("[data-reveal]")
        .forEach((node, i) => {
          revealNodes.push({ node, stagger: i * 0.05 });
        });
    });
    const track = why?.querySelector<HTMLElement>(".why-carousel-track") ?? null;
    const groups = why
      ? Array.from(why.querySelectorAll<HTMLElement>(".why-carousel-group"))
      : [];
    const cards = science
      ? Array.from(science.querySelectorAll<HTMLElement>(".science-card"))
      : [];
    /* Word-by-word reveal blocks in the About copy */
    const wordGroups = about
      ? Array.from(
          about.querySelectorAll<HTMLElement>("[data-reveal-words]")
        ).map((el) => ({
          el,
          words: Array.from(el.querySelectorAll<HTMLElement>(".w")),
        }))
      : [];

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduced) {
      if (about) about.style.setProperty("--about-in", "1");
      revealNodes.forEach(({ node }) => {
        node.style.opacity = "1";
        node.style.transform = "none";
      });
      [...bandRefs.current, ...band2Refs.current].forEach((b) => {
        if (b) b.style.transform = "scaleY(1)";
      });
      return;
    }

    /*
      Site-wide smooth motion: wheel input is re-timed through an
      exponential chase, then written back to the native scroll position.
      Native scroll stays authoritative — touch, keyboard, scrollbar and
      anchor jumps are detected as external moves and adopted instantly.
    */
    const wheel = { target: 0, pos: 0, active: false };
    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const onWheel = (e: WheelEvent) => {
      /* ctrl+wheel = browser zoom; deltaY 0 = horizontal intent */
      if (e.ctrlKey || e.deltaY === 0) return;
      e.preventDefault();
      const step =
        e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      if (!wheel.active) {
        wheel.active = true;
        wheel.target = wheel.pos = window.scrollY;
      }
      wheel.target = clamp(wheel.target + e.deltaY * step, 0, maxScroll());
    };
    window.addEventListener("wheel", onWheel, { passive: false });

    const s = {
      wipeT: 0,
      wipe: 0,
      wipe2T: 0,
      wipe2: 0,
      whyTop: Infinity,
      whyOn: false,
      scienceOn: false,
      aboutOn: false,
      aboutInT: 0,
      aboutIn: 0,
      reveals: [] as number[],
      wordP: [] as number[],
      prevSy: window.scrollY || 0,
      boostT: 0,
      boost: 0,
      carouselX: 0,
      groupW: 0,
      cardT: [0, 0, 0],
      finOn: false,
      finP: 0,
      last: performance.now(),
      running: true,
    };

    const sample = (dt: number) => {
      if (!about || !why || !science) return;

      const vh = window.innerHeight;
      const sy = window.scrollY || window.pageYOffset;

      /*
        Wipe 1 length from pxpush.com sampling: bands essentially full by ~0.6vh.
        The showreel thumb lives in the hero flow, so the rising bands swallow
        it along with the rest of the stage — no separate layer.
      */
      const wipeLen = vh * 0.65;
      s.wipeT = clamp(sy / wipeLen, 0, 1);

      /* About content after wipe is mostly done */
      s.aboutInT = clamp((s.wipeT - 0.55) / 0.4, 0, 1);

      /*
        Wipe 2 (blue): same technique, but a longer 0.9vh scrub so the blue
        rise reads slower than the hero wipe. 0 when Why's top is at the
        viewport bottom; 1 when it reaches 0.1vh.
      */
      const whyRect = why.getBoundingClientRect();
      s.whyTop = whyRect.top;
      s.wipe2T = clamp((vh - whyRect.top) / (vh * 0.9), 0, 1);
      s.whyOn = whyRect.bottom > -vh * 0.5 && whyRect.top < vh * 1.5;

      /* Scroll velocity (px/s) → carousel speed boost target */
      const rawVel = dt > 0 ? Math.abs(sy - s.prevSy) / dt : 0;
      s.prevSy = sy;
      s.boostT = clamp(rawVel / CAROUSEL_VEL_SCALE, 0, 6);

      /* Word-sweep progress per About copy block */
      const aboutRect = about.getBoundingClientRect();
      s.aboutOn = aboutRect.bottom > -vh * 0.3 && aboutRect.top < vh * 1.3;
      if (s.aboutOn) {
        s.wordP = wordGroups.map(({ el }) => {
          const r = el.getBoundingClientRect();
          const start = vh * 0.92;
          const end = vh * 0.35;
          return clamp((start - r.top) / (start - end), 0, 1);
        });
      }

      /* Loop period = distance between duplicate groups; self-corrects on resize */
      if (s.whyOn && groups.length === 2) {
        s.groupW = groups[1].offsetLeft - groups[0].offsetLeft;
      }

      /* Science stack: cover progress per docked card (dim + shrink only) */
      const scienceRect = science.getBoundingClientRect();
      s.scienceOn =
        scienceRect.bottom > -vh * 0.5 && scienceRect.top < vh * 1.5;
      if (s.scienceOn && cards.length > 1) {
        const stackTopPx = vh * STACK_TOP;
        for (let i = 0; i < cards.length - 1; i++) {
          const cardH = cards[i].offsetHeight;
          /*
            0 → incoming card's top touches the docked card's bottom;
            1 → fully covering. Incoming cards carry no transform, so
            rect.top is their true position — no feedback loop.
          */
          const nextTop = cards[i + 1].getBoundingClientRect().top;
          s.cardT[i] =
            cardH > 0
              ? clamp((stackTopPx + cardH - nextTop) / cardH, 0, 1)
              : 0;
        }
      }

      /* Finale: echo-rise + foot progress as the section fills the viewport */
      if (finale) {
        const fr = finale.getBoundingClientRect();
        s.finOn = fr.top < vh * 1.2 && fr.bottom > -vh * 0.3;
        if (s.finOn) {
          s.finP = clamp((vh - fr.top) / (vh * 0.85), 0, 1);
        }
      }

      /* Text reveals — all sections */
      s.reveals = revealNodes.map(({ node, stagger }) => {
        const r = node.getBoundingClientRect();
        const mid = r.top + r.height * 0.35;
        const start = vh * 0.95;
        const end = vh * 0.45;
        const base = clamp((start - mid) / (start - end), 0, 1);
        return clamp(base - stagger, 0, 1);
      });

      /* About sits above wipe 1 once bands are full */
      about.style.zIndex = s.wipeT > 0.92 ? "20" : "10";
      /* Defensive: Why above About while the blue wipe hands off */
      why.style.zIndex = s.wipe2T > 0.92 ? "25" : "5";
    };

    const paint = (now: number) => {
      if (!s.running) return;
      const dt = Math.min(0.05, (now - s.last) / 1000);
      s.last = now;

      /* Smooth-scroll step runs first so sample() reads the eased position */
      if (wheel.active) {
        if (Math.abs(window.scrollY - wheel.pos) > 1.5) {
          /* Scrollbar / keys / anchors moved the page — adopt, don't fight */
          wheel.target = wheel.pos = window.scrollY;
        } else if (Math.abs(wheel.target - wheel.pos) > 0.1) {
          wheel.pos = damp(wheel.pos, wheel.target, 8, dt);
          window.scrollTo(0, wheel.pos);
        }
      }

      sample(dt);

      const wipe = wipeRef.current;
      const wipe2 = wipe2Ref.current;
      if (!wipe || !about) return;

      /* Wipes = nearly 1:1 scrub */
      s.wipe = damp(s.wipe, s.wipeT, 18, dt);
      s.wipe2 = damp(s.wipe2, s.wipe2T, 18, dt);
      s.aboutIn = damp(s.aboutIn, s.aboutInT, 5, dt);
      /* Boost rises fast on scroll bursts, settles slowly back to the crawl */
      s.boost = damp(s.boost, s.boostT, s.boostT > s.boost ? 8 : 2.5, dt);

      if (s.wipeT < 0.002) s.wipe = 0;
      if (s.wipe2T < 0.002) s.wipe2 = 0;

      /* Drive each band’s scaleY — the actual px.push technique */
      bandRefs.current.forEach((band, i) => {
        if (!band) return;
        band.style.transform = `scaleY(${bandScale(s.wipe, i)})`;
      });
      band2Refs.current.forEach((band, i) => {
        if (!band) return;
        band.style.transform = `scaleY(${bandScale(s.wipe2, i)})`;
      });

      wipe.style.opacity = s.wipe > 0.001 ? "1" : "0";
      wipe.style.visibility = s.wipe > 0.001 ? "visible" : "hidden";
      /* Hide wipe once about grey is fully covering (same color underneath) */
      if (s.wipe > 0.98 && about.getBoundingClientRect().top < 40) {
        wipe.style.opacity = "0";
        wipe.style.visibility = "hidden";
      }

      if (wipe2) {
        wipe2.style.opacity = s.wipe2 > 0.001 ? "1" : "0";
        wipe2.style.visibility = s.wipe2 > 0.001 ? "visible" : "hidden";
        /* Hide once the flat-blue Why section covers the same pixels */
        if (s.wipe2 > 0.98 && s.whyTop < 40) {
          wipe2.style.opacity = "0";
          wipe2.style.visibility = "hidden";
        }
      }

      /*
        Carousel: slow crawl, boosted by damped scroll velocity.
        Modulo against the measured group distance keeps the loop seamless.
      */
      if (track && s.whyOn && s.groupW > 1) {
        s.carouselX =
          (s.carouselX + CAROUSEL_BASE * (1 + s.boost) * dt) % s.groupW;
        track.style.transform = `translate3d(${-s.carouselX}px, 0, 0)`;
      }

      /*
        Science cards: position is 100% native sticky — a card rides the
        scroll 1:1, stops at the dock, and the next one covers it. No JS
        repositioning at all: any remap moves the card at a different
        speed than the page around it, which reads as vertical wobble.
        JS only dims + gently shrinks a covered card; transform-origin
        is its top edge (see CSS), so the shrink can't shift it down.
      */
      if (s.scienceOn) {
        for (let i = 0; i < cards.length - 1; i++) {
          const e = easeInOutCubic(s.cardT[i]);
          cards[i].style.transform = `scale(${lerp(1, 0.955, e)})`;
          cards[i].style.setProperty("--covered", String(e * 0.8));
        }
      }

      /* Finale: echo slices rise bottom→top, foot fades in near page end */
      if (finale && s.finOn) {
        for (let k = 0; k < 4; k++) {
          const local = clamp((s.finP - k * 0.12) / 0.55, 0, 1);
          finale.style.setProperty(
            `--fe${k + 1}`,
            easeOutCubic(local).toFixed(4)
          );
        }
        const foot = clamp((s.finP - 0.5) / 0.4, 0, 1);
        finale.style.setProperty("--ffoot", easeInOutCubic(foot).toFixed(4));
      }

      /* Word-by-word sweep through the About copy */
      if (s.aboutOn) {
        wordGroups.forEach((group, gi) => {
          const prev = Number(group.el.dataset.w ?? "0");
          const next = damp(prev, s.wordP[gi] ?? 0, 4, dt);
          group.el.dataset.w = String(next);
          const n = group.words.length;
          const fade = Math.max(3, Math.round(n * 0.22));
          group.words.forEach((word, wi) => {
            const t = clamp((next * (n + fade) - wi) / fade, 0, 1);
            word.style.opacity = String(0.14 + 0.86 * easeInOutCubic(t));
          });
        });
      }

      about.style.setProperty("--about-in", String(s.aboutIn));

      revealNodes.forEach(({ node }, i) => {
        const target = s.reveals[i] ?? 0;
        const prev = Number(node.dataset.s ?? "0");
        const next = damp(prev, target, 3.2, dt);
        node.dataset.s = String(next);
        const e = easeInOutCubic(next);
        node.style.opacity = String(e);
        node.style.transform = `translate3d(0, ${lerp(40, 0, easeOutCubic(next))}px, 0)`;
      });
    };

    let rafId = 0;
    const loop = (now: number) => {
      paint(now);
      if (s.running) rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      s.running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("wheel", onWheel);
    };
  }, []);

  return (
    <>
      {/* Global CRT scanlines — always on, like px.push */}
      <div className="scanlines" aria-hidden="true" />

      <section className="hero" aria-label="VoidForm hero">
        <ColorBlockTrail />

        <div className="blue-zone">
          <header className="header">
            <Link href="/" className="logo">
              VoidForm
            </Link>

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
                  priority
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

        {/*
          px.push technique: 10 full-width bars in a column grid.
          Each scaleY(0→1) from transform-origin bottom, staggered bottom→top.
        */}
        <div ref={wipeRef} className="band-wipe" aria-hidden="true">
          {Array.from({ length: BAND_COUNT }, (_, i) => (
            <div
              key={i}
              className="band-wipe__bar"
              ref={(el) => {
                bandRefs.current[i] = el;
              }}
            />
          ))}
        </div>
      </section>

      <AboutSection
        ref={aboutRef}
        tail={
          /* Blue wipe over About's last viewport — reveals the Why section */
          <div
            ref={wipe2Ref}
            className="band-wipe band-wipe--blue"
            aria-hidden="true"
          >
            {Array.from({ length: BAND_COUNT }, (_, i) => (
              <div
                key={i}
                className="band-wipe__bar"
                ref={(el) => {
                  band2Refs.current[i] = el;
                }}
              />
            ))}
          </div>
        }
      />

      <WhySection ref={whyRef} />
      <ScienceSection ref={scienceRef} />
      <FinaleSection ref={finaleRef} />
    </>
  );
}
