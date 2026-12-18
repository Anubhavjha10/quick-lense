"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { CartItem, Product } from "@/types";
import CartDrawer from "@/components/store/CartDrawer";
import ProductQuickViewModal from "@/components/store/ProductQuickViewModal";

const CART_STORAGE_KEY = "quick-lense-cart";
const WISHLIST_STORAGE_KEY = "quick-lense-wishlist";

interface StoreContextValue {
  cartItems: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  wishlistIds: number[];
  isCartOpen: boolean;
  quickViewProduct: Product | null;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: Product, size?: string, colorHex?: string) => void;
  removeFromCart: (productId: number, size: string, colorHex: string) => void;
  updateQuantity: (productId: number, size: string, colorHex: string, delta: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return ctx;
}

interface StoreProviderProps {
  children: ReactNode;
}

export default function StoreProvider({ children }: StoreProviderProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [hydrated, setHydrated] = useState<boolean>(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as CartItem[];
        if (Array.isArray(parsed)) setCartItems(parsed);
      }
      if (savedWishlist) {
        const parsed = JSON.parse(savedWishlist) as number[];
        if (Array.isArray(parsed)) setWishlistIds(parsed);
      }
    } catch {
      // Ignore invalid local storage state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlistIds, hydrated]);

  const addToCart = (product: Product, size?: string, colorHex?: string): void => {
    const resolvedSize = size ?? product.defaultSize;
    const resolvedColor =
      product.colors.find((c) => c.hex === colorHex) ?? product.colors[0];

    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.size === resolvedSize &&
          item.colorHex === resolvedColor.hex
      );
      if (existingIndex > -1) {
        return prev.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          size: resolvedSize,
          colorName: resolvedColor.name,
          colorHex: resolvedColor.hex,
          quantity: 1,
          imageStyle: product.imageStyle,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: number, size: string, colorHex: string): void => {
    setCartItems((prev) =>
      prev.filter(
        (item) =>
          !(item.productId === productId && item.size === size && item.colorHex === colorHex)
      )
    );
  };

  const updateQuantity = (
    productId: number,
    size: string,
    colorHex: string,
    delta: number
  ): void => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size && item.colorHex === colorHex
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = (): void => setCartItems([]);

  const toggleWishlist = (productId: number): void => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const isWishlisted = (productId: number): boolean => wishlistIds.includes(productId);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cartItems,
        cartCount,
        cartSubtotal,
        wishlistIds,
        isCartOpen,
        quickViewProduct,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isWishlisted,
        openQuickView: (product) => setQuickViewProduct(product),
        closeQuickView: () => setQuickViewProduct(null),
      }}
    >
      {children}
      <CartDrawer />
      <ProductQuickViewModal />
    </StoreContext.Provider>
  );
}
