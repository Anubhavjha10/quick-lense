"use client";

import type { RefObject } from "react";
import Navbar from "@/components/layout/Navbar";
import type { Product } from "@/types";

interface ProductStageProps {
  activeProduct: Product;
  q1Product: Product;
  q2Product: Product;
  mainImgRef: RefObject<HTMLImageElement>;
  onPrev: () => void;
  onNext: () => void;
}

export default function ProductStage({
  activeProduct,
  q1Product,
  q2Product,
  mainImgRef,
  onPrev,
  onNext,
}: ProductStageProps) {
  return (
    <div className="relative flex min-h-0 flex-col bg-white">
      <Navbar variant="shop" />

      <div className="relative flex min-h-0 flex-1 items-end justify-center overflow-hidden px-6 py-6 main-img-container">
        <button
          type="button"
          onClick={onPrev}
          className="absolute left-6 top-1/2 z-40 -translate-y-1/2 text-sm font-semibold tracking-wide text-ink/60 transition-colors hover:text-ink md:left-10"
        >
          ‹ PREV
        </button>

        {/* Q2 Thumbnail */}
        <div className="pointer-events-none absolute bottom-6 left-6 z-10 h-[42%] w-[120px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={q2Product.image}
            alt=""
            className="flip-item h-full w-full object-contain object-bottom"
            style={{ opacity: 0.32, filter: "blur(6px)" }}
            draggable={false}
            data-flip-id={q2Product.id}
            data-index="q2"
          />
        </div>

        {/* Q1 Thumbnail */}
        <div className="pointer-events-none absolute bottom-6 left-[94px] z-20 h-[58%] w-[160px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={q1Product.image}
            alt=""
            className="flip-item h-full w-full object-contain object-bottom"
            style={{ opacity: 0.55, filter: "blur(3px)" }}
            draggable={false}
            data-flip-id={q1Product.id}
            data-index="q1"
          />
        </div>

        {/* Main Stage */}
        <div className="relative z-30 flex h-full w-full max-w-[480px] items-end justify-center">
          <div className="parallax-wrapper pointer-events-none absolute -top-[5%] left-0 w-full h-[110%]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={mainImgRef}
              src={activeProduct.image}
              alt={activeProduct.name}
              className="flip-item absolute inset-0 h-full w-full object-contain object-bottom"
              style={{ opacity: 1, filter: "blur(0px)" }}
              draggable={false}
              data-flip-id={activeProduct.id}
              data-index="main"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onNext}
          className="absolute right-6 top-1/2 z-40 -translate-y-1/2 text-sm font-semibold tracking-wide text-ink/60 transition-colors hover:text-ink md:right-10"
        >
          NEXT ›
        </button>
      </div>
    </div>
  );
}
