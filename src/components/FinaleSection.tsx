"use client";

import { forwardRef } from "react";

const FinaleSection = forwardRef<HTMLElement>(function FinaleSection(
  _props,
  ref
) {
  return (
    <section
      ref={ref}
      id="finale"
      className="finale"
      aria-label="Everything built to upgrade and launch businesses"
    >
      <div className="finale-crt" aria-hidden="true" />

      <h2 className="finale-title" data-reveal>
        Everything Built To Upgrade And Launch Businesses
      </h2>

      {/* Liquid wobble for the wordmark echo slices (px.push-style) */}
      <svg className="finale-liquid-defs" aria-hidden="true" focusable="false">
        <filter id="vf-liquid" x="-20%" y="-80%" width="140%" height="260%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.006 0.028"
            numOctaves="1"
            seed="4"
          />
          <feDisplacementMap
            in="SourceGraphic"
            scale="9"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>

      {/* Each piece reveals on its own scroll threshold, staggered in DOM order */}
      <div className="finale-center">
        <span
          className="finale-orb finale-orb--light"
          aria-hidden="true"
          data-reveal
        />
        <span
          className="finale-orb finale-orb--mid"
          aria-hidden="true"
          data-reveal
        />
        <span
          className="finale-orb finale-orb--dark"
          aria-hidden="true"
          data-reveal
        />
        <span className="finale-wordmark" data-reveal>
          <span className="finale-wordmark-inner">
            <span className="finale-echoes" aria-hidden="true">
              <span className="finale-echo finale-echo--4">Voidform</span>
              <span className="finale-echo finale-echo--3">Voidform</span>
              <span className="finale-echo finale-echo--2">Voidform</span>
              <span className="finale-echo finale-echo--1">Voidform</span>
            </span>
            Voidform
          </span>
        </span>
        <p className="finale-tagline" data-reveal>
          Design, Develop &amp;
          <br />
          Create By Hand
        </p>
      </div>

      {/* Faded in via --ffoot from the scroll loop — see .finale-foot */}
      <div className="finale-foot">
        <p className="finale-note">
          Voidform is a studio of one, by design. The same person who designs
          the screen writes the code behind it and directs the content that
          fills it.
        </p>
        <svg
          className="finale-spark"
          width="42"
          height="42"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M10.5 3.4 C10.7 1.4 13.3 1.4 13.5 3.4 Q14.6 9.4 20.6 10.5 C22.6 10.7 22.6 13.3 20.6 13.5 Q14.6 14.6 13.5 20.6 C13.3 22.6 10.7 22.6 10.5 20.6 Q9.4 14.6 3.4 13.5 C1.4 13.3 1.4 10.7 3.4 10.5 Q9.4 9.4 10.5 3.4 Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </section>
  );
});

export default FinaleSection;
