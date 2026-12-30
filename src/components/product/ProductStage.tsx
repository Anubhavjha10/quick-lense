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

      <div className="relative flex h-[215px] items-center justify-center overflow-hidden px-3 pb-0 pt-1 sm:h-[260px] sm:px-6 sm:py-3 lg:h-auto lg:min-h-0 lg:flex-1 lg:items-end lg:px-6 lg:py-6 main-img-container">
        <button
          type="button"
          onClick={onPrev}
          className="absolute left-3 top-1/2 z-40 -translate-y-1/2 text-[11px] font-semibold tracking-wide text-ink/60 transition-colors hover:text-ink sm:left-6 sm:text-sm md:left-10"
        >
          ‹ PREV
        </button>

        {/* Q2 Thumbnail */}
        <div className="pointer-events-none absolute bottom-1 left-2 z-10 h-[32%] w-[62px] sm:bottom-2 sm:left-4 sm:w-[90px] lg:bottom-6 lg:left-6 lg:h-[42%] lg:w-[120px]">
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
        <div className="pointer-events-none absolute bottom-1 left-[42px] z-20 h-[42%] w-[82px] sm:bottom-2 sm:left-[68px] sm:w-[120px] lg:bottom-6 lg:left-[94px] lg:h-[58%] lg:w-[160px]">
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
        <div className="relative z-30 flex h-full w-full max-w-[230px] items-center justify-center sm:max-w-[300px] lg:max-w-[480px] lg:items-end">
          <div className="parallax-wrapper pointer-events-none absolute inset-0 lg:-top-[5%] lg:left-0 lg:w-full lg:h-[110%]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={mainImgRef}
              src={activeProduct.image}
              alt={activeProduct.name}
              className="flip-item absolute inset-0 h-full w-full object-contain object-center lg:object-bottom"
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
          className="absolute right-3 top-1/2 z-40 -translate-y-1/2 text-[11px] font-semibold tracking-wide text-ink/60 transition-colors hover:text-ink sm:right-6 sm:text-sm md:right-10"
        >
          NEXT ›
        </button>
      </div>
    </div>
  );
}
