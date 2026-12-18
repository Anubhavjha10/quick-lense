"use client";

import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import { identityGallery } from "@/data/home";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const loopedGallery: string[] = [...identityGallery, ...identityGallery];

interface CurveBarProps {
  flip?: boolean;
}

function CurveBar({ flip = false }: CurveBarProps) {
  return (
    <svg
      viewBox="0 0 100 20"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute left-0 right-0 z-20 h-12 w-full sm:h-16 md:h-24 ${
        flip ? "bottom-0 rotate-180" : "top-0"
      }`}
      style={{ filter: "drop-shadow(0 6px 6px rgba(17,17,17,0.06))" }}
    >
      <path d="M0,0 L100,0 L100,11 Q50,-8 0,11 Z" fill="white" />
    </svg>
  );
}

export default function IdentityShowcase() {
  const sectionRef = useRef<HTMLElement>(null);

  useScrollReveal(sectionRef, {
    selector: ".identity-reveal",
    start: "top 80%",
    triggerMode: "section",
  });

  return (
    <section ref={sectionRef} className="w-full overflow-hidden bg-white pt-12 pb-24 md:pt-16 md:pb-32">
      <div className="identity-reveal mx-auto max-w-2xl px-6 text-center">
        <h2 className="text-3xl font-bold leading-[1.1] tracking-tight text-ink md:text-5xl">
          Express Your Identity
          <br />
          With Our Unique Style
        </h2>
        <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-ink/50 md:text-base">
          Showcase your true self with a collection built on bold silhouettes
          and honest craft — style that speaks before you do.
        </p>
      </div>

      <div className="identity-reveal relative mt-14 h-[280px] w-screen overflow-hidden sm:h-[340px] md:h-[460px]">
        <CurveBar />
        <div className="flex h-full w-max gap-2 animate-marquee md:gap-3">
          {loopedGallery.map((src, i) => (
            <div
              key={`${src}-${i}`}
              className="relative h-full w-[130px] shrink-0 sm:w-[170px] md:w-[210px]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt=""
                className="h-full w-full object-cover object-top"
                draggable={false}
              />
            </div>
          ))}
        </div>
        <CurveBar flip />
      </div>

      <div className="identity-reveal mx-auto mt-12 flex max-w-5xl flex-col items-center justify-between gap-8 px-6 sm:flex-row">
        <div className="flex items-center gap-3">
          <div className="flex -space-x-3">
            {["#8C2B23", "#33422F", "#2C3A4B"].map((hex, i) => (
              <span
                key={hex}
                className="h-9 w-9 rounded-full border-2 border-white"
                style={{ backgroundColor: hex, zIndex: 3 - i }}
              />
            ))}
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-ink">100+ Reviews</p>
            <p className="text-xs text-ink/50">Consistent and satisfied</p>
          </div>
        </div>

        <a
          href="#shop"
          className="text-xs font-semibold tracking-[0.2em] text-ink/70 underline underline-offset-4 transition-colors hover:text-ink"
        >
          EXPLORE MORE
        </a>

        <div className="relative flex h-20 w-20 items-center justify-center">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-spin-slow text-ink/40">
            <path
              id="scrollCirclePath"
              d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
              fill="none"
            />
            <text fontSize="7.2" letterSpacing="1.5" fill="currentColor">
              <textPath href="#scrollCirclePath" startOffset="0%">
                SCROLL DOWN • SCROLL DOWN •
              </textPath>
            </text>
          </svg>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-white">
            <ArrowDown size={13} />
          </span>
        </div>
      </div>
    </section>
  );
}
