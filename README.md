# VoidForm

Retained creative department site — hero built from the Figma mockup.

## Stack

- Next.js (App Router) + React
- TypeScript
- Fonts: Helvetica / Helvetica Neue (system), JetBrains Mono (`next/font`)

## Run

```bash
cd voidform
npm run dev
```

Open **http://localhost:2500** (port is fixed in `package.json`, not 3000).

```bash
npm run build
npm start   # also port 2500
```

## Structure

- `src/components/Hero.tsx` — full hero (nav, marquee, stage, footer)
- `src/app/globals.css` — design tokens + layout
- `public/filming.jpg` — hero background
- `public/showreel.png` — demo / showreel thumbnail

The headline is an intentional infinite marquee (`DESIGNING · DEVELOPING ·`), so it clips at the edges by design.
