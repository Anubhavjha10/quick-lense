"use client";

import { useRef } from "react";
import { newArrivals } from "@/data/home";
import { useScrollReveal } from "@/hooks/useScrollReveal";
import TiltCard from "@/components/animations/TiltCard";

export default function NewArrivals() {
  const sectionRef = useRef<HTMLElement>(null);

  useScrollReveal(sectionRef, {
    selector: ".arrival-reveal",
    start: "top 88%",
    triggerMode: "element",
    delayStep: 0.06,
  });

  return (
    <section ref={sectionRef} className="w-full bg-offwhite px-6 pt-12 pb-24 md:px-14 md:pt-16 md:pb-32">
      <div className="arrival-reveal mb-10 flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.25em] text-ink/40">JUST ARRIVED</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink md:text-4xl">
            New Arrivals
          </h2>
        </div>
        <a
          href="#shop"
          className="hidden text-xs font-semibold tracking-wide text-ink/60 underline underline-offset-4 transition-colors hover:text-ink sm:block"
        >
          View All Products
        </a>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {newArrivals.map((item) => (
          <div key={item.key} className="arrival-reveal group flex flex-col">
            <TiltCard tiltAmount={10} className="relative flex aspect-[3/4] items-end overflow-hidden rounded-3xl bg-white shadow-neu">
              <span className="absolute left-4 top-4 z-10 rounded-full bg-ink px-3 py-1 text-[10px] font-semibold tracking-wide text-white">
                NEW
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.name}
                className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                draggable={false}
              />
            </TiltCard>
            <p className="mt-4 text-sm font-semibold text-ink">{item.name}</p>
            <p className="mt-1 text-xs leading-snug text-ink/50">{item.blurb}</p>
            <p className="mt-2 text-sm font-semibold text-ink">
              ${item.price.toFixed(2)}
              {item.originalPrice && (
                <span className="ml-2 text-ink/35 line-through">
                  ${item.originalPrice.toFixed(2)}
                </span>
              )}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
