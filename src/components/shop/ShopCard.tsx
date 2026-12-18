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
      className="group flex flex-col rounded-3xl bg-white p-4 shadow-neu transition-shadow hover:shadow-neu-lg sm:p-5"
    >
      <div className="relative h-72 w-full overflow-hidden rounded-2xl bg-[#EFEEEA] sm:h-72">
        {product.badge && (
          <span className="absolute left-3.5 top-3.5 z-10 rounded-full bg-ink px-3 py-1 text-[10px] font-semibold tracking-wider text-white">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-sm transition-transform hover:scale-105 ${
            wishlisted ? "text-ink" : "text-ink/55 hover:text-ink"
          }`}
        >
          <Heart size={16} className={wishlisted ? "fill-ink text-ink" : ""} strokeWidth={1.75} />
        </button>

        <button
          type="button"
          onClick={() => openQuickView(product)}
          aria-label={`View details for ${product.name}`}
          className={`block h-full w-full cursor-pointer ${
            product.imageStyle === "cover" ? "" : "bg-white p-6"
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
          className="absolute bottom-3 left-3.5 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-[11px] font-semibold text-ink shadow-sm backdrop-blur-sm transition-all hover:bg-white"
        >
          <Eye size={13} />
          Quick View
        </button>
      </div>

      <div className="mt-4 flex flex-1 flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink/45">
              {product.category}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
              <Star size={12} className="fill-amber-400 text-amber-400" />
              {product.rating}
              <span className="font-normal text-ink/45">({product.reviews})</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => openQuickView(product)}
            className="mt-1.5 block text-left text-base font-semibold text-ink transition-colors hover:text-ink/75"
          >
            {product.name}
          </button>

          {(product.frameShape || product.frameMaterial) && (
            <p className="mt-1 text-xs text-ink/50">
              {[product.frameShape, product.frameMaterial].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-black/5 pt-3.5">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold text-ink">${product.price.toFixed(2)}</span>
              {product.originalPrice && (
                <span className="text-xs text-ink/40 line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5">
              {product.colors.map((c) => (
                <span
                  key={c.hex}
                  title={c.name}
                  className="h-3 w-3 rounded-full border border-black/15"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => addToCart(product)}
            aria-label={`Add ${product.name} to bag`}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold tracking-wide text-white transition-transform hover:scale-[1.03]"
          >
            <ShoppingBag size={14} strokeWidth={1.75} />
            <span>Add</span>
          </button>
        </div>
      </div>
    </TiltCard>
  );
}
