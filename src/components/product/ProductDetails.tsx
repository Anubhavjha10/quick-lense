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
    <div className="relative flex flex-col justify-center overflow-hidden bg-white px-5 py-8 sm:px-8 md:px-14 lg:py-10">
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
      <div className="absolute inset-0 bg-white/75 backdrop-blur-[1px]" />

      {/* All text/controls sit above the video */}
      <div className="relative z-10">
        <div ref={detailsRef}>
          <p className="text-xs font-medium tracking-wide text-ink/40">
            HOME <span className="mx-1">›</span> {product.category.toUpperCase()}
          </p>

          <div className="mt-4 flex items-center gap-1.5 text-sm">
            <Star size={15} className="fill-amber-400 text-amber-400" />
            <span className="font-semibold text-ink">{product.rating}</span>
            <span className="text-ink/40">({product.reviews})</span>
          </div>

          <h2 className="mt-3 text-3xl font-bold uppercase leading-[1.05] tracking-tight text-ink sm:text-4xl md:text-5xl">
            {product.name}
          </h2>

          <p className="mt-4 text-2xl font-semibold text-ink">${product.price.toFixed(2)}</p>

          <div className="mt-8">
            <p className="text-xs font-semibold tracking-wide text-ink/50">
              SELECT FRAME SIZE (MM)
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => onSelectSize(size)}
                  className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-medium transition-colors ${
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

          <div className="mt-7">
            <p className="text-xs font-semibold tracking-wide text-ink/50">SELECT COLOR</p>
            <div className="mt-3 flex gap-3">
              {product.colors.map((color) => (
                <button
                  key={color.hex}
                  type="button"
                  aria-label={color.name}
                  onClick={() => onSelectColor(color.hex)}
                  style={{ backgroundColor: color.hex }}
                  className={`h-9 w-9 rounded-lg transition-shadow ${
                    selectedColor === color.hex
                      ? "ring-2 ring-ink ring-offset-2"
                      : "shadow-neu"
                  }`}
                />
              ))}
            </div>
          </div>

          <p className="mt-7 max-w-md text-sm leading-relaxed text-ink/55">
            {product.description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => addToCart(product, selectedSize, selectedColor)}
          className="mt-9 flex w-full items-center justify-between rounded-2xl bg-ink px-7 py-5 text-sm font-semibold tracking-wide text-white transition-transform hover:scale-[1.01]"
        >
          <span>ADD TO CART</span>
          <span className="flex items-center gap-3">
            ${product.price.toFixed(2)}
            <ShoppingBag size={18} strokeWidth={1.75} />
          </span>
        </button>
      </div>
    </div>
  );
}
