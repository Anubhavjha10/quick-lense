"use client";

import type { RefObject } from "react";
import { Star, ShoppingBag } from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";
import type { Product } from "@/types";

interface ProductDetailsProps {
  product: Product;
  mounted: boolean;
  selectedSize: string;
  selectedColor: string;
  detailsRef: RefObject<HTMLDivElement>;
  onSelectSize: (size: string) => void;
  onSelectColor: (hex: string) => void;
}

export default function ProductDetails({
  product,
  mounted,
  selectedSize,
  selectedColor,
  detailsRef,
  onSelectSize,
  onSelectColor,
}: ProductDetailsProps) {
  const { addToCart } = useStore();
  return (
    <div className="relative flex flex-col justify-center overflow-hidden bg-white px-4 pb-6 pt-3 sm:px-8 sm:pb-8 sm:pt-4 md:px-14 lg:px-14 lg:py-10">
      {/* Video as full bg — multiply blend strips the light studio background */}
      {mounted && (
        <video
          src="/videos/product.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{ mixBlendMode: "multiply" }}
        />
      )}

      {/* White overlay to keep text legible over the video */}
      <div className="absolute inset-0 bg-white/80 backdrop-blur-[1px] lg:bg-white/75" />

      {/* All text/controls sit above the video */}
      <div className="relative z-10">
        <div ref={detailsRef} className="flex flex-col lg:block">
          {/* Breadcrumb & Rating — single compact row on mobile, stacked identically on desktop */}
          <div className="flex items-center justify-between gap-2 lg:block">
            <p className="truncate text-[10px] font-medium tracking-wide text-ink/40 lg:text-xs">
              HOME <span className="mx-1">›</span> {product.category.toUpperCase()}
            </p>

            <div className="flex shrink-0 items-center gap-1 text-xs lg:mt-4 lg:gap-1.5 lg:text-sm">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 lg:h-[15px] lg:w-[15px]" />
              <span className="font-semibold text-ink">{product.rating}</span>
              <span className="text-ink/40">({product.reviews})</span>
            </div>
          </div>

          {/* Product Name & Price — connected compact header on mobile, original stack on desktop */}
          <div className="mt-1.5 flex items-start justify-between gap-3 lg:mt-0 lg:block">
            <h2 className="text-xl font-bold uppercase leading-[1.08] tracking-tight text-ink sm:text-3xl lg:mt-3 lg:text-5xl lg:leading-[1.05]">
              {product.name}
            </h2>

            <p className="shrink-0 text-lg font-bold text-ink sm:text-xl lg:mt-4 lg:text-2xl lg:font-semibold">
              ${product.price.toFixed(2)}
            </p>
          </div>

          {/* Short clamped description right under title on mobile; original spot on desktop */}
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink/55 lg:hidden">
            {product.description}
          </p>

          {/* Compact Size & Color pickers on mobile; unchanged stack on desktop */}
          <div className="mt-3.5 flex flex-wrap items-start justify-between gap-3 lg:mt-0 lg:block">
            <div className="lg:mt-8">
              <p className="text-[10px] font-semibold tracking-wide text-ink/50 lg:text-xs">
                SELECT FRAME SIZE (MM)
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5 lg:mt-3 lg:gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => onSelectSize(size)}
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-colors lg:h-11 lg:w-11 lg:text-sm ${
                      selectedSize === size
                        ? "border-2 border-ink text-ink"
                        : "border border-black/15 text-ink/60 hover:border-ink/40"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:mt-7">
              <p className="text-[10px] font-semibold tracking-wide text-ink/50 lg:text-xs">
                SELECT COLOR
              </p>
              <div className="mt-1.5 flex gap-2 lg:mt-3 lg:gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color.hex}
                    type="button"
                    aria-label={color.name}
                    onClick={() => onSelectColor(color.hex)}
                    style={{ backgroundColor: color.hex }}
                    className={`h-7 w-7 rounded-lg transition-shadow lg:h-9 lg:w-9 ${
                      selectedColor === color.hex
                        ? "ring-2 ring-ink ring-offset-2"
                        : "shadow-neu"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <p className="mt-7 hidden max-w-md text-sm leading-relaxed text-ink/55 lg:block">
            {product.description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => addToCart(product, selectedSize, selectedColor)}
          className="mt-4 flex w-full items-center justify-between rounded-xl bg-ink px-5 py-3.5 text-xs font-semibold tracking-wide text-white transition-transform hover:scale-[1.01] sm:text-sm lg:mt-9 lg:rounded-2xl lg:px-7 lg:py-5 lg:text-sm"
        >
          <span>ADD TO CART</span>
          <span className="flex items-center gap-2 lg:gap-3">
            ${product.price.toFixed(2)}
            <ShoppingBag className="h-4 w-4 lg:h-[18px] lg:w-[18px]" strokeWidth={1.75} />
          </span>
        </button>
      </div>
    </div>
  );
}
