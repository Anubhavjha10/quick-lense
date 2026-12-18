"use client";

import { useEffect, useState } from "react";
import { X, Star, ShoppingBag, Heart } from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";

export default function ProductQuickViewModal() {
  const {
    quickViewProduct,
    closeQuickView,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const [selectedSize, setSelectedSize] = useState<string>("52");
  const [selectedColor, setSelectedColor] = useState<string>("#111111");

  useEffect(() => {
    if (!quickViewProduct) return;
    setSelectedSize(quickViewProduct.defaultSize);
    setSelectedColor(quickViewProduct.colors[0].hex);
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const wishlisted = isWishlisted(quickViewProduct.id);

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]">
      <div className="absolute inset-0" onClick={closeQuickView} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={quickViewProduct.name}
        className="relative z-10 grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-3xl bg-white shadow-neu-lg md:grid-cols-2"
      >
        <button
          type="button"
          onClick={closeQuickView}
          aria-label="Close quick view"
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-offwhite text-ink transition-colors hover:bg-black/10"
        >
          <X size={18} />
        </button>

        <div className="relative flex min-h-[280px] items-center justify-center bg-offwhite p-8 md:min-h-[420px]">
          {quickViewProduct.badge && (
            <span className="absolute left-5 top-5 rounded-full bg-ink px-3 py-1 text-[10px] font-semibold tracking-wide text-white">
              {quickViewProduct.badge}
            </span>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={quickViewProduct.image}
            alt={quickViewProduct.name}
            className={`max-h-[320px] w-full rounded-2xl ${
              quickViewProduct.imageStyle === "cover"
                ? "h-full object-cover object-top"
                : "object-contain"
            }`}
          />
        </div>

        <div className="flex flex-col justify-between p-6 md:p-9">
          <div>
            <p className="text-xs font-medium tracking-wide text-ink/45">
              QUICK LENSE <span className="mx-1">›</span>{" "}
              {quickViewProduct.category.toUpperCase()}
            </p>

            <div className="mt-3 flex items-center gap-1.5 text-sm">
              <Star size={15} className="fill-amber-400 text-amber-400" />
              <span className="font-semibold text-ink">{quickViewProduct.rating}</span>
              <span className="text-ink/45">({quickViewProduct.reviews} reviews)</span>
            </div>

            <h2 className="mt-2 text-2xl font-bold uppercase leading-tight tracking-tight text-ink md:text-3xl">
              {quickViewProduct.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-ink">
                ${quickViewProduct.price.toFixed(2)}
              </span>
              {quickViewProduct.originalPrice && (
                <span className="text-base text-ink/40 line-through">
                  ${quickViewProduct.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            {(quickViewProduct.frameShape || quickViewProduct.frameMaterial) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {quickViewProduct.frameShape && (
                  <span className="rounded-full bg-offwhite px-3 py-1 text-xs font-medium text-ink/75">
                    Shape: {quickViewProduct.frameShape}
                  </span>
                )}
                {quickViewProduct.frameMaterial && (
                  <span className="rounded-full bg-offwhite px-3 py-1 text-xs font-medium text-ink/75">
                    Material: {quickViewProduct.frameMaterial}
                  </span>
                )}
              </div>
            )}

            <div className="mt-6">
              <p className="text-xs font-semibold tracking-wide text-ink/50">
                SELECT FRAME SIZE (MM)
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {quickViewProduct.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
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

            <div className="mt-5">
              <p className="text-xs font-semibold tracking-wide text-ink/50">SELECT COLOR</p>
              <div className="mt-2.5 flex gap-3">
                {quickViewProduct.colors.map((color) => (
                  <button
                    key={color.hex}
                    type="button"
                    aria-label={color.name}
                    onClick={() => setSelectedColor(color.hex)}
                    style={{ backgroundColor: color.hex }}
                    className={`h-8 w-8 rounded-lg transition-shadow ${
                      selectedColor === color.hex
                        ? "ring-2 ring-ink ring-offset-2"
                        : "shadow-neu"
                    }`}
                  />
                ))}
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-ink/60">
              {quickViewProduct.description}
            </p>
          </div>

          <div className="mt-7 flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                addToCart(quickViewProduct, selectedSize, selectedColor);
                closeQuickView();
              }}
              className="flex flex-1 items-center justify-between rounded-2xl bg-ink px-6 py-4 text-xs font-semibold tracking-wider text-white transition-transform hover:scale-[1.01] sm:text-sm"
            >
              <span>ADD TO BAG</span>
              <span className="flex items-center gap-2.5">
                ${quickViewProduct.price.toFixed(2)}
                <ShoppingBag size={17} strokeWidth={1.75} />
              </span>
            </button>
            <button
              type="button"
              aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              onClick={() => toggleWishlist(quickViewProduct.id)}
              className={`flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-2xl border transition-colors ${
                wishlisted
                  ? "border-ink bg-ink text-white"
                  : "border-black/15 bg-white text-ink hover:border-ink"
              }`}
            >
              <Heart size={18} className={wishlisted ? "fill-white" : ""} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
