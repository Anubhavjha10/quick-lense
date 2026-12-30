"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, Heart, Loader2, ArrowLeft } from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";
import { shopCatalog } from "@/data/products";
import type { Product } from "@/types";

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
  const [checkoutStep, setCheckoutStep] = useState<boolean>(false);
  const [orderNumber, setOrderNumber] = useState<string>("");
  const [submittingOrder, setSubmittingOrder] = useState<boolean>(false);
  const [orderError, setOrderError] = useState<string>("");
  const [customerName, setCustomerName] = useState<string>("");
  const [customerEmail, setCustomerEmail] = useState<string>("");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [shippingAddress, setShippingAddress] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("Cash on Delivery");
  const [liveProducts, setLiveProducts] = useState<Product[]>(shopCatalog);

  useEffect(() => {
    if (!isCartOpen) return;
    let active = true;
    fetch("/api/catalog", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products?: Product[] } | null) => {
        if (active && Array.isArray(data?.products)) {
          setLiveProducts(data.products);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const wishlistProducts = liveProducts.filter((p) => wishlistIds.includes(p.id));

  const handleCheckout = (): void => {
    setOrderError("");
    setCheckoutStep(true);
  };

  const handlePlaceOrder = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setOrderError("");
    setSubmittingOrder(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          paymentMethod,
          items: cartItems.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            size: i.size,
            colorName: i.colorName,
            colorHex: i.colorHex,
          })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        orderNumber?: string;
      };
      if (!res.ok) {
        setOrderError(data.error || "Unable to place order.");
        return;
      }
      setOrderNumber(data.orderNumber || "");
      setCheckoutStep(false);
      setCheckedOut(true);
      clearCart();
    } catch {
      setOrderError("Network error while placing order. Please try again.");
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleClose = (): void => {
    setCheckedOut(false);
    setCheckoutStep(false);
    setOrderError("");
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
                  <h3 className="mt-5 text-xl font-bold text-ink">Order Placed</h3>
                  {orderNumber && (
                    <p className="mt-2 rounded-full bg-offwhite px-3.5 py-1 font-mono text-xs font-semibold text-ink">
                      {orderNumber}
                    </p>
                  )}
                  <p className="mt-2 max-w-xs text-sm text-ink/60">
                    Thank you for shopping with Quick Lense. Your order is recorded and awaiting confirmation.
                  </p>
                  <Link
                    href="/shop"
                    onClick={handleClose}
                    className="mt-6 rounded-full bg-ink px-6 py-3 text-xs font-semibold tracking-wider text-white transition-transform hover:scale-105"
                  >
                    CONTINUE SHOPPING
                  </Link>
                </div>
              ) : checkoutStep ? (
                <form
                  id="ql-storefront-checkout"
                  onSubmit={handlePlaceOrder}
                  className="space-y-4"
                >
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink/60 hover:text-ink"
                  >
                    <ArrowLeft size={14} />
                    Back to bag
                  </button>
                  <h3 className="text-lg font-bold text-ink">Delivery Details</h3>
                  {orderError && (
                    <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                      {orderError}
                    </p>
                  )}
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink/70">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="h-10 w-full rounded-xl border border-black/10 bg-offwhite px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink/70">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="h-10 w-full rounded-xl border border-black/10 bg-offwhite px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink/70">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="h-10 w-full rounded-xl border border-black/10 bg-offwhite px-3.5 text-sm text-ink focus:border-ink focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink/70">
                      Shipping Address *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      className="w-full rounded-xl border border-black/10 bg-offwhite p-3 text-sm text-ink focus:border-ink focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink/70">
                      Payment Method
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="h-10 w-full rounded-xl border border-black/10 bg-offwhite px-3 text-sm text-ink focus:border-ink focus:outline-none"
                    >
                      <option value="Cash on Delivery">Cash on Delivery</option>
                      <option value="Bank Transfer (Pending Verification)">
                        Bank Transfer (Pending Verification)
                      </option>
                    </select>
                  </div>
                </form>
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
                {checkoutStep ? (
                  <button
                    type="submit"
                    form="ql-storefront-checkout"
                    disabled={submittingOrder}
                    className="flex w-full items-center justify-between rounded-2xl bg-ink px-6 py-4 text-sm font-semibold tracking-wide text-white transition-transform hover:scale-[1.01] disabled:opacity-60"
                  >
                    <span className="inline-flex items-center gap-2">
                      {submittingOrder && <Loader2 size={15} className="animate-spin" />}
                      {submittingOrder ? "PLACING ORDER..." : "PLACE ORDER"}
                    </span>
                    <span>${cartSubtotal.toFixed(2)}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="flex w-full items-center justify-between rounded-2xl bg-ink px-6 py-4 text-sm font-semibold tracking-wide text-white transition-transform hover:scale-[1.01]"
                  >
                    <span>CHECKOUT</span>
                    <span>${cartSubtotal.toFixed(2)}</span>
                  </button>
                )}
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
