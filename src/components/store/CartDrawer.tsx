"use client";

import { useState } from "react";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, Heart } from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";
import { shopCatalog } from "@/data/products";

export default function CartDrawer() {
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    wishlistIds,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    addToCart,
    toggleWishlist,
  } = useStore();

  const [tab, setTab] = useState<"bag" | "wishlist">("bag");
  const [checkedOut, setCheckedOut] = useState<boolean>(false);

  if (!isCartOpen) return null;

  const wishlistProducts = shopCatalog.filter((p) => wishlistIds.includes(p.id));

  const handleCheckout = (): void => {
    setCheckedOut(true);
    clearCart();
  };

  const handleClose = (): void => {
    setCheckedOut(false);
    closeCart();
  };

  return (
    <div className="fixed inset-0 z-[90] flex justify-end bg-black/35 backdrop-blur-[2px]">
      <div className="absolute inset-0" onClick={handleClose} aria-hidden="true" />
      <aside
        aria-label="Shopping Bag"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-neu-lg"
      >
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("bag")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider transition-colors ${
                tab === "bag" ? "bg-ink text-white" : "bg-offwhite text-ink/70 hover:text-ink"
              }`}
            >
              BAG ({cartCount})
            </button>
            <button
              type="button"
              onClick={() => setTab("wishlist")}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider transition-colors ${
                tab === "wishlist"
                  ? "bg-ink text-white"
                  : "bg-offwhite text-ink/70 hover:text-ink"
              }`}
            >
              SAVED ({wishlistProducts.length})
            </button>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-offwhite text-ink transition-colors hover:bg-black/10"
          >
            <X size={18} />
          </button>
        </div>

        {tab === "bag" ? (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {checkedOut ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-offwhite text-ink shadow-neu">
                    <ShoppingBag size={24} />
                  </span>
                  <h3 className="mt-5 text-xl font-bold text-ink">Order Confirmed</h3>
                  <p className="mt-2 max-w-xs text-sm text-ink/60">
                    Thank you for shopping with Quick Lense. Your eyewear order has been placed.
                  </p>
                  <Link
                    href="/shop"
                    onClick={handleClose}
                    className="mt-6 rounded-full bg-ink px-6 py-3 text-xs font-semibold tracking-wider text-white transition-transform hover:scale-105"
                  >
                    CONTINUE SHOPPING
                  </Link>
                </div>
              ) : cartItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-offwhite text-ink/50 shadow-neu">
                    <ShoppingBag size={24} />
                  </span>
                  <p className="mt-4 text-base font-semibold text-ink">Your bag is empty</p>
                  <p className="mt-1 max-w-xs text-sm text-ink/55">
                    Explore our optical frames and sunglasses to add pairs to your bag.
                  </p>
                  <Link
                    href="/shop"
                    onClick={handleClose}
                    className="mt-6 rounded-full bg-ink px-6 py-3 text-xs font-semibold tracking-wider text-white transition-transform hover:scale-105"
                  >
                    BROWSE EYEWEAR
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {cartItems.map((item) => (
                    <div
                      key={`${item.productId}-${item.size}-${item.colorHex}`}
                      className="flex gap-4 rounded-2xl bg-offwhite p-3.5"
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white p-1.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image}
                          alt={item.name}
                          className={`h-full w-full ${
                            item.imageStyle === "cover"
                              ? "object-cover object-top"
                              : "object-contain"
                          }`}
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-ink">{item.name}</p>
                            <p className="mt-0.5 flex items-center gap-2 text-xs text-ink/55">
                              <span>{item.size}mm</span>
                              <span>•</span>
                              <span className="inline-flex items-center gap-1">
                                <span
                                  className="inline-block h-2.5 w-2.5 rounded-full border border-black/15"
                                  style={{ backgroundColor: item.colorHex }}
                                />
                                {item.colorName}
                              </span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(item.productId, item.size, item.colorHex)
                            }
                            aria-label={`Remove ${item.name}`}
                            className="text-ink/40 transition-colors hover:text-ink"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center gap-2 rounded-full bg-white px-2 py-1 shadow-sm">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                updateQuantity(item.productId, item.size, item.colorHex, -1)
                              }
                              className="flex h-6 w-6 items-center justify-center rounded-full text-ink/70 hover:bg-offwhite"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="min-w-[18px] text-center text-xs font-semibold text-ink">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                updateQuantity(item.productId, item.size, item.colorHex, 1)
                              }
                              className="flex h-6 w-6 items-center justify-center rounded-full text-ink/70 hover:bg-offwhite"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <p className="text-sm font-semibold text-ink">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cartItems.length > 0 && !checkedOut && (
              <div className="border-t border-black/10 px-6 py-5">
                <div className="mb-4 flex items-center justify-between text-sm">
                  <span className="font-medium text-ink/60">Subtotal</span>
                  <span className="text-lg font-bold text-ink">${cartSubtotal.toFixed(2)}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="flex w-full items-center justify-between rounded-2xl bg-ink px-6 py-4 text-sm font-semibold tracking-wide text-white transition-transform hover:scale-[1.01]"
                >
                  <span>CHECKOUT</span>
                  <span>${cartSubtotal.toFixed(2)}</span>
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {wishlistProducts.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-offwhite text-ink/50 shadow-neu">
                  <Heart size={24} />
                </span>
                <p className="mt-4 text-base font-semibold text-ink">No saved frames yet</p>
                <p className="mt-1 max-w-xs text-sm text-ink/55">
                  Tap the heart icon on any eyewear frame to save it for later.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {wishlistProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-4 rounded-2xl bg-offwhite p-3.5"
                  >
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-white p-1.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.image}
                        alt={product.name}
                        className={`h-full w-full ${
                          product.imageStyle === "cover"
                            ? "object-cover object-top"
                            : "object-contain"
                        }`}
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-1">
                      <p className="text-sm font-semibold text-ink">{product.name}</p>
                      <p className="text-xs text-ink/55">${product.price.toFixed(2)}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => addToCart(product)}
                          className="rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-semibold text-white"
                        >
                          Add to Bag
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          className="rounded-full bg-white px-3 py-1.5 text-[11px] font-semibold text-ink/70 hover:text-ink"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
