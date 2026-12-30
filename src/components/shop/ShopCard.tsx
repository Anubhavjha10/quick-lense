"use client";

import { Heart, ShoppingBag, Star, Eye } from "lucide-react";
import TiltCard from "@/components/animations/TiltCard";
import { useStore } from "@/components/store/StoreProvider";
import type { Product } from "@/types";

interface ShopCardProps {
  product: Product;
}

export default function ShopCard({ product }: ShopCardProps) {
  const { addToCart, toggleWishlist, isWishlisted, openQuickView } = useStore();
  const wishlisted = isWishlisted(product.id);

  return (
    <TiltCard
      tiltAmount={5}
      className="group flex min-w-0 flex-col rounded-2xl bg-white p-2.5 shadow-neu transition-shadow hover:shadow-neu-lg sm:rounded-3xl sm:p-5"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#EFEEEA] sm:aspect-auto sm:h-72 sm:rounded-2xl">
        {product.badge && (
          <span className="absolute left-2 top-2 z-10 max-w-[calc(100%-3rem)] truncate rounded-full bg-ink px-2 py-0.5 text-[8px] font-semibold tracking-wider text-white sm:left-3.5 sm:top-3.5 sm:max-w-none sm:px-3 sm:py-1 sm:text-[10px]">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition-transform hover:scale-105 sm:right-3.5 sm:top-3.5 sm:h-9 sm:w-9 ${
            wishlisted ? "text-ink" : "text-ink/55 hover:text-ink"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${wishlisted ? "fill-ink text-ink" : ""}`} strokeWidth={1.75} />
        </button>

        <button
          type="button"
          onClick={() => openQuickView(product)}
          aria-label={`View details for ${product.name}`}
          className={`block h-full w-full cursor-pointer ${
            product.imageStyle === "cover" ? "" : "bg-white p-2.5 sm:p-6"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image}
            alt={product.name}
            className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
              product.imageStyle === "cover"
                ? "object-cover object-top"
                : "object-contain object-center"
            }`}
            draggable={false}
          />
        </button>

        <button
          type="button"
          onClick={() => openQuickView(product)}
          className="absolute bottom-2 left-2 z-10 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[9.5px] font-semibold text-ink shadow-sm backdrop-blur-sm transition-all hover:bg-white sm:bottom-3 sm:left-3.5 sm:gap-1.5 sm:px-3.5 sm:py-1.5 sm:text-[11px]"
        >
          <Eye className="h-3 w-3 sm:h-[13px] sm:w-[13px]" />
          <span className="hidden sm:inline">Quick View</span>
          <span className="sm:hidden">View</span>
        </button>
      </div>

      <div className="mt-2.5 flex min-w-0 flex-1 flex-col justify-between sm:mt-4">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-1.5 sm:gap-2">
            <span className="truncate text-[9px] font-semibold uppercase tracking-wider text-ink/45 sm:text-[11px]">
              {product.category}
            </span>
            <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-semibold text-ink sm:gap-1 sm:text-xs">
              <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400 sm:h-3 sm:w-3" />
              {product.rating}
              <span className="hidden font-normal text-ink/45 sm:inline">({product.reviews})</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => openQuickView(product)}
            className="mt-1 line-clamp-2 block w-full text-left text-xs font-semibold leading-snug text-ink transition-colors hover:text-ink/75 sm:mt-1.5 sm:line-clamp-none sm:text-base"
          >
            {product.name}
          </button>

          {(product.frameShape || product.frameMaterial) && (
            <p className="mt-0.5 truncate text-[10px] text-ink/50 sm:mt-1 sm:whitespace-normal sm:text-xs">
              {[product.frameShape, product.frameMaterial].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>

        <div className="mt-2.5 flex flex-col items-stretch gap-2 border-t border-black/5 pt-2.5 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-3.5">
          <div className="flex items-center justify-between gap-2 sm:block">
            <div className="flex min-w-0 flex-wrap items-baseline gap-1 sm:gap-2">
              <span className="text-xs font-bold text-ink sm:text-base">${product.price.toFixed(2)}</span>
              {product.originalPrice && (
                <span className="text-[10px] text-ink/40 line-through sm:text-xs">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1 sm:mt-1.5 sm:gap-1.5">
              {product.colors.slice(0, 3).map((c) => (
                <span
                  key={c.hex}
                  title={c.name}
                  className="h-2.5 w-2.5 rounded-full border border-black/15 sm:h-3 sm:w-3"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => addToCart(product)}
            aria-label={`Add ${product.name} to bag`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-ink px-3 py-2 text-[11px] font-semibold tracking-wide text-white transition-transform hover:scale-[1.03] sm:w-auto sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs"
          >
            <ShoppingBag className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={1.75} />
            <span>Add</span>
          </button>
        </div>
      </div>
    </TiltCard>
  );
}
