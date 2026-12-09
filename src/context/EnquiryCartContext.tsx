"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { ProductItem } from "@/lib/content/types";

interface EnquiryCartContextType {
  cartItems: ProductItem[];
  addToCart: (product: ProductItem) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  activeEnquiryProduct: ProductItem | null;
  openEnquiryModal: (product: ProductItem) => void;
  closeEnquiryModal: () => void;
}

const EnquiryCartContext = createContext<EnquiryCartContextType | undefined>(undefined);

const STORAGE_KEY = "medelis.enquiry-cart.v1";

/**
 * Reads the saved shortlist. Storage can be unavailable (private windows,
 * blocked site data) or hold something stale from an older shape, so every
 * failure resolves to an empty cart rather than throwing on first render.
 */
function readStoredCart(): ProductItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ProductItem =>
        typeof item === "object" && item !== null && typeof (item as ProductItem).id === "string",
    );
  } catch {
    return [];
  }
}

export function EnquiryCartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<ProductItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeEnquiryProduct, setActiveEnquiryProduct] = useState<ProductItem | null>(null);
  // The first render must match the server's empty cart, so the stored cart is
  // adopted after mount and only then does saving begin.
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setCartItems(readStoredCart());
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Storage full or blocked. The cart still works for this session.
    }
  }, [cartItems, isHydrated]);

  const addToCart = (product: ProductItem) => {
    setCartItems((prev) => {
      if (prev.some((item) => item.id === product.id)) return prev;
      return [...prev, product];
    });
  };

  const removeFromCart = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const openEnquiryModal = (product: ProductItem) => {
    setActiveEnquiryProduct(product);
  };

  const closeEnquiryModal = () => {
    setActiveEnquiryProduct(null);
  };

  return (
    <EnquiryCartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        activeEnquiryProduct,
        openEnquiryModal,
        closeEnquiryModal,
      }}
    >
      {children}
    </EnquiryCartContext.Provider>
  );
}

export function useEnquiryCart() {
  const context = useContext(EnquiryCartContext);
  if (!context) {
    throw new Error("useEnquiryCart must be used within an EnquiryCartProvider");
  }
  return context;
}
