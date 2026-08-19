import Image from "next/image";
import Link from "next/link";
import { Baloo_2 } from "next/font/google";

/* Rounded display face for the 404 scene only — loaded per-file */
const baloo = Baloo_2({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

function Sparkle({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M10.5 3.4 C10.7 1.4 13.3 1.4 13.5 3.4 Q14.6 9.4 20.6 10.5 C22.6 10.7 22.6 13.3 20.6 13.5 Q14.6 14.6 13.5 20.6 C13.3 22.6 10.7 22.6 10.5 20.6 Q9.4 14.6 3.4 13.5 C1.4 13.3 1.4 10.7 3.4 10.5 Q9.4 9.4 10.5 3.4 Z"
        fill="currentColor"
      />
    </svg>
  );
}

function Cloud({ variant, priority }: { variant: string; priority?: boolean }) {
  return (
    <div className={`nf-cloud nf-cloud--${variant}`}>
      <Image
        src="/Clouds.png"
        alt=""
        fill
        sizes="70vw"
        quality={75}
        priority={priority}
      />
    </div>
  );
}

export default function NotFound() {
  return (
    <main className={`${baloo.className} nf`}>
      <div aria-hidden="true">
        <Cloud variant="tl" priority />
        <Cloud variant="tr" />
        <Cloud variant="ml" />
        <Cloud variant="br" />
      </div>

      <header className="nf-brand">
        <Sparkle className="nf-brand-star" />
        <span>Voidform</span>
      </header>

      <p className="nf-code" aria-hidden="true">
        404
      </p>

      <div className="nf-monster">
        <div className="nf-monster-float">
          <Image
            src="/Fluffy confused monsta.png"
            alt="A confused blue monster scratching its head"
            fill
            priority
            sizes="(max-width: 700px) 150vw, 1100px"
            quality={92}
          />
        </div>
      </div>

      <h1 className="nf-title">oops, I think we&rsquo;re lost</h1>

      <Link href="/" className="nf-home">
        Back to home
      </Link>
    </main>
  );
}
