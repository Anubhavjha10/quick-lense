"use client";

import { useLayoutEffect, type RefObject } from "react";
import { gsap } from "@/lib/animations/gsap";

export interface UseScrollRevealOptions {
  /** CSS selector scoped to sectionRef for animated elements. */
  selector: string;
  /** ScrollTrigger start position (e.g. "top 80%", "top 85%"). */
  start?: string;
  /**
   * "section" triggers all matching elements together when the section enters view.
   * "element" creates an individual ScrollTrigger for each matching element.
   */
  triggerMode?: "section" | "element";
  /** Stagger delay between elements when triggerMode is "section". */
  stagger?: number;
  /** Per-item delay multiplier (i * delayStep) when triggerMode is "element". */
  delayStep?: number;
}

/**
 * Applies the shared 3D perspective slide-up reveal animation on scroll.
 */
export function useScrollReveal(
  sectionRef: RefObject<HTMLElement>,
  {
    selector,
    start = "top 80%",
    triggerMode = "section",
    stagger = 0.08,
    delayStep = 0,
  }: UseScrollRevealOptions
): void {
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (triggerMode === "element") {
        gsap.utils.toArray<HTMLElement>(selector).forEach((el, i) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 50, rotateX: -40, transformPerspective: 1000 },
            {
              opacity: 1,
              y: 0,
              rotateX: 0,
              duration: 0.8,
              ...(delayStep > 0 ? { delay: i * delayStep } : {}),
              ease: "power3.out",
              scrollTrigger: { trigger: el, start },
            }
          );
        });
        return;
      }

      gsap.fromTo(
        selector,
        { opacity: 0, y: 50, rotateX: -40, transformPerspective: 1000 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.8,
          stagger,
          ease: "power3.out",
          scrollTrigger: { trigger: sectionRef.current, start },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [sectionRef, selector, start, triggerMode, stagger, delayStep]);
}
