"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { collections, getCollectionProductCount } from "@/data/collections";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import TiltCard from "@/components/animations/TiltCard";

export default function CollectionsShowcase() {
  const sectionRef = useRef<HTMLElement>(null);

  useScrollReveal(sectionRef, {
    selector: ".col-reveal",
    start: "top 88%",
    triggerMode: "element",
    delayStep: 0.05,
  });

  return (
    <section ref={sectionRef} className="w-full bg-offwhite px-5 pb-24 pt-6 md:px-14 md:pt-10">
      <div className="mx-auto max-w-[1400px]">
        {/* Editorial Intro */}
        <div className="col-reveal flex flex-col justify-between gap-6 pb-10 md:flex-row md:items-end md:pb-14">
          <div>
            <p className="text-xs font-semibold tracking-[0.25em] text-ink/45">
              CURATED EYEWEAR EDITS
            </p>
            <h1 className="mt-3 text-4xl font-bold leading-[1.02] tracking-tight text-ink sm:text-5xl md:text-6xl">
              Collections.
            </h1>
          </div>

          <div className="flex flex-col items-start gap-4 md:max-w-md md:items-end md:text-right">
            <p className="text-sm leading-relaxed text-ink/60 md:text-base">
              Distinct eyewear capsules organized by silhouette, material, and daily mood — select any collection to shop its matching frames.
            </p>
            <Link
              href="/shop"
              className="text-xs font-semibold tracking-[0.2em] text-ink/70 underline underline-offset-4 transition-colors hover:text-ink"
            >
              VIEW ALL FRAMES
            </Link>
          </div>
        </div>

        {/* Editorial Collections Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection) => {
            const count = getCollectionProductCount(collection.slug);

            return (
              <div key={collection.slug} className="col-reveal">
                <TiltCard
                  tiltAmount={4}
                  className="group relative flex h-[430px] w-full flex-col justify-end overflow-hidden rounded-3xl bg-[#EDECE8] shadow-neu sm:h-[470px]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={collection.image}
                    alt={collection.name}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    style={{ objectPosition: collection.imagePosition ?? "center" }}
                    draggable={false}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                  <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-7">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-ink backdrop-blur-sm">
                        {collection.tag}
                      </span>
                      <span className="rounded-full border border-white/25 bg-black/35 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                        {count} {count === 1 ? "Frame" : "Frames"}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/75">
                        {collection.subtitle}
                      </p>
                      <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        {collection.name}
                      </h2>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/80">
                        {collection.description}
                      </p>

                      <Link
                        href={`/shop?collection=${collection.slug}`}
                        className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-ink transition-transform hover:scale-105"
                      >
                        <span>Explore Collection</span>
                        <ArrowUpRight size={14} />
                      </Link>
                    </div>
                  </div>
                </TiltCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
