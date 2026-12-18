"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, Eye, Feather, ShieldCheck, Sparkles } from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import TiltCard from "@/components/animations/TiltCard";

const brandValues = [
  {
    key: "style",
    icon: Sparkles,
    title: "Timeless Style",
    description:
      "Clean geometric silhouettes and balanced bridge lines designed to complement everyday expression without excess.",
  },
  {
    key: "comfort",
    icon: Feather,
    title: "All-Day Comfort",
    description:
      "Thoughtfully proportioned temples and sculpted nose pads engineered so frames sit lightly from morning to evening.",
  },
  {
    key: "quality",
    icon: ShieldCheck,
    title: "Refined Craft",
    description:
      "Polished acetates and slender metallic finishes selected for crisp detailing, smooth hinges, and lasting structure.",
  },
  {
    key: "confidence",
    icon: Eye,
    title: "Everyday Confidence",
    description:
      "Eyewear tailored across multiple frame widths (48mm–56mm) so every pair fits naturally and feels unmistakably yours.",
  },
];

export default function AboutContent() {
  const sectionRef = useRef<HTMLElement>(null);

  useScrollReveal(sectionRef, {
    selector: ".about-reveal",
    start: "top 86%",
    triggerMode: "element",
    delayStep: 0.05,
  });

  return (
    <section ref={sectionRef} className="w-full overflow-hidden bg-offwhite px-5 pb-24 pt-6 md:px-14 md:pt-10">
      <div className="mx-auto max-w-[1400px] space-y-12 md:space-y-16">
        {/* 1. Editorial About Hero */}
        <div className="about-reveal grid grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-neu lg:h-[460px] lg:grid-cols-[1.15fr_0.85fr]">
          <div className="flex flex-col justify-between p-6 sm:p-10 md:p-14">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-ink/45">
                ABOUT QUICK LENSE
              </p>
              <h1 className="mt-3 text-4xl font-bold leading-[1.03] tracking-tight text-ink sm:text-5xl md:text-6xl">
                Eyewear Shaped For Clarity &amp; Character.
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-ink/60 md:text-base">
                Quick Lense is a modern eyewear studio dedicated to optical frames and sunglasses that balance architectural proportion, effortless comfort, and quiet confidence.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-xs font-semibold tracking-wider text-white transition-transform hover:scale-[1.02]"
              >
                <span>SHOP EYEWEAR</span>
                <ArrowUpRight size={14} />
              </Link>
              <Link
                href="/collections"
                className="inline-flex items-center gap-2 rounded-full bg-offwhite px-6 py-3 text-xs font-semibold tracking-wider text-ink transition-colors hover:bg-black/5"
              >
                <span>VIEW COLLECTIONS</span>
              </Link>
            </div>
          </div>

          <div className="relative h-72 w-full overflow-hidden bg-[#EFEEEA] sm:h-80 lg:h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/others/14411b388e42a556faf51faa50522971.jpg"
              alt="Quick Lense eyewear portrait"
              className="h-full w-full object-cover object-top"
              draggable={false}
            />
          </div>
        </div>

        {/* 2. Brand Story & Vision */}
        <div className="about-reveal grid grid-cols-1 items-center gap-8 rounded-3xl bg-white p-6 shadow-neu sm:p-8 md:p-12 lg:grid-cols-2 lg:gap-14">
          <div className="relative h-72 w-full overflow-hidden rounded-2xl bg-[#EFEEEA] sm:h-96">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/others/8028e4627b84d16f84581f0bc379e0ad.jpg"
              alt="Quick Lense optical story"
              className="h-full w-full object-cover object-top"
              draggable={false}
            />
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-[0.25em] text-ink/45">
              STORY &amp; VISION
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-[1.1] tracking-tight text-ink md:text-4xl">
              Designed Around How You See The World.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-ink/60 md:text-base">
              We started Quick Lense with a focused belief: great eyewear should never force a choice between visual ease and personal style. Every frame in our catalog—from crisp rectangular optical profiles to classic teardrop aviators—is curated to feel natural the moment you put it on.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ink/60 md:text-base">
              Our vision is simple: keep silhouettes honest, proportions balanced, and finishes clean so your frames elevate your daily routine rather than competing with it.
            </p>
          </div>
        </div>

        {/* 3. Our Eyewear Philosophy */}
        <div className="about-reveal grid grid-cols-1 items-center gap-8 rounded-3xl bg-white p-6 shadow-neu sm:p-8 md:p-12 lg:grid-cols-2 lg:gap-14">
          <div className="order-2 flex flex-col justify-center lg:order-1">
            <p className="text-xs font-semibold tracking-[0.25em] text-ink/45">
              EYEWEAR PHILOSOPHY
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-[1.1] tracking-tight text-ink md:text-4xl">
              Precision Fit Meets Minimal Form.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-ink/60 md:text-base">
              Because every face has its own geometry, our frames span narrow to wide widths (48mm through 56mm) across polished acetates, lightweight metals, and crystal-clear finishes.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-ink/60 md:text-base">
              Whether you reach for a structured browline for focused workdays or tinted square sunglasses for bright afternoons, Quick Lense pairs reliable fit with understated character.
            </p>
          </div>

          <div className="relative order-1 h-72 w-full overflow-hidden rounded-2xl bg-[#EFEEEA] sm:h-96 lg:order-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/others/f3ad03722e2a8cdb3bfbd672040769f5.jpg"
              alt="Quick Lense eyewear philosophy"
              className="h-full w-full object-cover object-top"
              draggable={false}
            />
          </div>
        </div>

        {/* 4. Brand Values */}
        <div className="about-reveal">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-ink/45">WHAT GUIDES US</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink md:text-4xl">
                Our Core Values
              </h2>
            </div>
            <p className="max-w-md text-sm text-ink/60">
              Four principles behind every optical frame and sunglass silhouette in the Quick Lense collection.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {brandValues.map(({ key, icon: Icon, title, description }) => (
              <TiltCard
                key={key}
                tiltAmount={5}
                className="flex flex-col justify-between rounded-3xl bg-white p-6 shadow-neu"
              >
                <div>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-offwhite text-ink shadow-sm">
                    <Icon size={20} strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-5 text-lg font-bold tracking-tight text-ink">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/60">{description}</p>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>

        {/* 5. Final CTA */}
        <div className="about-reveal relative overflow-hidden rounded-3xl bg-ink px-6 py-12 text-white shadow-neu-lg sm:px-10 md:px-14 md:py-16">
          <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-xs font-semibold tracking-[0.25em] text-white/60">
                FIND YOUR FRAME
              </p>
              <h2 className="mt-3 text-3xl font-bold leading-[1.08] tracking-tight sm:text-4xl md:text-5xl">
                Ready To Discover Your Everyday Pair?
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-white/75 md:text-base">
                Browse our complete catalog of optical frames and sunglasses to compare shapes, finishes, and frame widths.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-xs font-semibold tracking-wider text-ink transition-transform hover:scale-105"
              >
                <span>SHOP ALL EYEWEAR</span>
                <ArrowUpRight size={15} />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-xs font-semibold tracking-wider text-white transition-colors hover:bg-white/10"
              >
                <span>CONTACT US</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
